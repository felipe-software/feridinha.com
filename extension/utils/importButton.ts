import { downloadFile } from "@/utils/downloadFile"
import { createIcon, type IconState } from "@/utils/icon"
import type { ImportRequest, ImportResult, OpenRequest } from "@/utils/messages"
import type { Platform } from "@/utils/platforms"
import { getSettings } from "@/utils/settings"
import { getSiteMessage } from "@/utils/siteName"

const RESET_DELAY = 2500
const MIN_LOADING_TIME = 900
const KEPT_ATTRIBUTES = [
    "class",
    "style",
    "type",
    "role",
    "tabindex",
    "dir",
    "width",
    "height",
    "data-e2e",
    "data-testid",
]
const importedUrls = new Map<string, string>()
const liveButtons = new WeakSet<Element>()

// A reloaded extension finds buttons from its previous run, which no longer respond to clicks.
export const hasImportButton = (container: ParentNode) => {
    const button = container.querySelector("[data-feridinha]")
    if (!button) return false
    if (liveButtons.has(button)) return true
    const wrapper = button.closest("rpl-tooltip") ?? button
    wrapper.remove()
    return false
}

const copyText = async (text: string) => {
    if (!document.hasFocus()) {
        await new Promise((resolve) => window.addEventListener("focus", resolve, { once: true }))
    }
    await navigator.clipboard.writeText(text)
}

const importLink = async (link: string) => {
    const request: ImportRequest = { link }
    const result: ImportResult = await browser.runtime.sendMessage(request)
    if ("error" in result) throw new Error(result.error ?? "")
    importedUrls.set(link, result.url)
    return result.url
}

const saveFile = (url: string) =>
    downloadFile(url).catch(() => {
        throw new Error(getSiteMessage("downloadError"))
    })

const openLink = (openUrl: string) => {
    const request: OpenRequest = { openUrl }
    return browser.runtime.sendMessage(request)
}

const cloneAppearance = (template: Element) => {
    const clone = template.cloneNode(true) as HTMLElement
    for (const element of [clone, ...clone.querySelectorAll("*")]) {
        for (const { name } of [...element.attributes]) {
            if (!KEPT_ATTRIBUTES.includes(name)) element.removeAttribute(name)
        }
    }
    return clone
}

const keepVisibleIcon = (template: Element, clone: Element) => {
    const icons = [...template.querySelectorAll("svg")]
    const visibleIndex = icons.findIndex((icon) => icon.getClientRects().length)
    if (icons.length < 2 || visibleIndex < 0) return
    clone.querySelectorAll("svg").forEach((icon, index) => {
        if (index !== visibleIndex) return icon.remove()
        icon.parentElement!.style.display = getComputedStyle(icons[index]!.parentElement!).display
    })
}

export const createImportButton = (
    template: Element,
    platform: Platform,
    getLink: () => string | null,
    setTooltip?: (label: string) => void,
) => {
    const root = cloneAppearance(template)
    root.dataset.feridinha = ""
    keepVisibleIcon(template, root)

    const button = root.matches("button, [role=button]")
        ? root
        : root.querySelector<HTMLElement>("button, [role=button]")!
    const svg = root.querySelector("svg")!
    svg.setAttribute("viewBox", "0 0 24 24")
    svg.setAttribute("aria-hidden", "true")
    const animateTo = createIcon(svg, platform)

    const text = [...root.querySelectorAll("*")].find((element) => !element.children.length && element.textContent)
    text?.remove()

    let state: IconState
    const setState = (next: IconState, label: string = getSiteMessage(next)) => {
        state = next
        root.dataset.feridinha = next
        animateTo(next)
        if (setTooltip) setTooltip(label)
        else button.title = label
        button.setAttribute("aria-label", label)
        button.setAttribute("aria-busy", String(next === "loading"))
    }

    const handlePress = async () => {
        if (state === "loading") return
        setState("loading")
        const loadingShown = new Promise((resolve) => setTimeout(resolve, MIN_LOADING_TIME))
        try {
            const link = getLink()
            if (!link) throw new Error()
            const url = importedUrls.get(link) ?? (await importLink(link))
            const { autoCopy, autoDownload, autoOpen } = await getSettings()
            if (autoCopy) await copyText(url)
            if (autoDownload) await saveFile(url)
            await loadingShown
            setState("done", getSiteMessage(autoCopy ? "done" : "doneWithoutCopy"))
            if (autoOpen) openLink(url)
        } catch (error) {
            setState("error", (error instanceof Error && error.message) || undefined)
        }
        setTimeout(() => state !== "loading" && setState("idle"), RESET_DELAY)
    }

    root.addEventListener("click", (event) => {
        event.preventDefault()
        event.stopPropagation()
        handlePress()
    })
    button.addEventListener("keydown", (event) => {
        if (button instanceof HTMLButtonElement || !["Enter", " "].includes(event.key)) return
        event.preventDefault()
        event.stopPropagation()
        handlePress()
    })

    liveButtons.add(root)
    setState("idle")
    return root
}
