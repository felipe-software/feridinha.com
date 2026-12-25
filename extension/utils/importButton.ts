import { icon } from "@/utils/icon"
import type { ImportRequest, ImportResult } from "@/utils/messages"

type ButtonState = "idle" | "loading" | "done" | "error"

export const BUTTON_SELECTOR = "[data-feridinha]"

const RESET_DELAY = 2500
const KEPT_ATTRIBUTES = ["class", "style", "type", "role", "tabindex", "dir", "width", "height"]
const importedUrls = new Map<string, string>()

const createIcon = () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg">${icon}</svg>`
    return [...new DOMParser().parseFromString(svg, "image/svg+xml").documentElement.childNodes]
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

const cloneAppearance = (template: Element) => {
    const clone = template.cloneNode(true) as HTMLElement
    for (const element of [clone, ...clone.querySelectorAll("*")]) {
        for (const { name } of [...element.attributes]) {
            if (!KEPT_ATTRIBUTES.includes(name)) element.removeAttribute(name)
        }
    }
    return clone
}

export const createImportButton = (template: Element, getLink: () => string | null) => {
    const root = cloneAppearance(template)
    root.dataset.feridinha = ""

    const button = root.matches("button, [role=button]")
        ? root
        : root.querySelector<HTMLElement>("button, [role=button]")!
    const svg = root.querySelector("svg")!
    svg.setAttribute("viewBox", "0 0 24 24")
    svg.setAttribute("aria-hidden", "true")
    svg.replaceChildren(...createIcon())

    let state: ButtonState
    const setState = (next: ButtonState, label: string = browser.i18n.getMessage(next)) => {
        state = next
        root.dataset.feridinha = next
        button.title = label
        button.setAttribute("aria-label", label)
        button.setAttribute("aria-busy", String(next === "loading"))
    }

    const handlePress = async () => {
        if (state === "loading") return
        setState("loading")
        try {
            const link = getLink()
            if (!link) throw new Error()
            await copyText(importedUrls.get(link) ?? (await importLink(link)))
            setState("done")
        } catch (error) {
            setState("error", (error instanceof Error && error.message) || undefined)
        }
        setTimeout(() => state !== "loading" && setState("idle"), RESET_DELAY)
    }

    button.addEventListener("click", (event) => {
        event.preventDefault()
        event.stopPropagation()
        void handlePress()
    })
    button.addEventListener("keydown", (event) => {
        if (button instanceof HTMLButtonElement || !["Enter", " "].includes(event.key)) return
        event.preventDefault()
        event.stopPropagation()
        void handlePress()
    })

    setState("idle")
    return root
}
