import "@/utils/importButton.css"
import { BUTTON_SELECTOR, createImportButton } from "@/utils/importButton"
import { getTikTokLink } from "@/utils/links"
import { requestMediaId } from "@/utils/mediaId"
import { observePage } from "@/utils/observePage"

const SHARE_SELECTOR = `[data-e2e="share-icon"]`

const SURFACE_SELECTOR = `[style*="background-color"]`

const matchSurface = (button: HTMLElement, item: Element) => {
    const surface = item.querySelector(SURFACE_SELECTOR)
    const buttonSurface = button.querySelector<HTMLElement>(SURFACE_SELECTOR)
    if (!surface || !buttonSurface) return
    const { width, height, backgroundColor } = getComputedStyle(surface)
    Object.assign(buttonSurface.style, { width, height, backgroundColor })
}

const findVideoLink = (share: Element) => {
    const id = requestMediaId(share)
    return getTikTokLink(id ? `/@_/video/${id}` : location.pathname)
}

const addButtons = () => {
    for (const share of document.querySelectorAll(SHARE_SELECTOR)) {
        const item = share.parentElement
        if (!item?.parentElement || item.parentElement.querySelector(BUTTON_SELECTOR)) continue

        const button = createImportButton(item, () => findVideoLink(share))
        button.querySelector("strong")?.remove()
        matchSurface(button, item)
        item.before(button)
    }
}

export default defineContentScript({
    matches: ["https://www.tiktok.com/*"],
    main: () => observePage(addButtons),
})
