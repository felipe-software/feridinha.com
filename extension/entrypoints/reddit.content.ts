import { findClosestTo, findIndexSafely, getCenter } from "@/utils/carousel"
import styles from "@/utils/importButton.css?inline"
import { createImportButton, hasImportButton } from "@/utils/importButton"
import { getRedditLink } from "@/utils/links"
import { observePage } from "@/utils/observePage"
import { REDDIT } from "@/utils/platforms"

const MEDIA_POST_SELECTOR = ["image", "video", "gif", "gallery"]
    .map((type) => `shreddit-post[post-type="${type}"]`)
    .join()

const findMediaIndex = (post: Element) => {
    const gallery = post.querySelector("gallery-carousel")
    if (!gallery) return
    const page = findClosestTo(getCenter(gallery), [...gallery.querySelectorAll(`li[slot^="page-"]`)])
    return page && Number(page.slot.replace("page-", ""))
}

const createTemplate = (comments: Element) => {
    const template = document.createElement("button")
    template.type = "button"
    template.className = comments.className
    template.append(comments.querySelector("svg")!.cloneNode())
    return template
}

const addButtons = () => {
    for (const post of document.querySelectorAll(MEDIA_POST_SELECTOR)) {
        const permalink = post.getAttribute("permalink") ?? ""
        const root = post.shadowRoot
        const comments = root?.querySelector(`[data-action-bar-action="comments"]:has(svg)`)
        const share = root?.querySelector(`slot[name="share-button"]`)
        if (!getRedditLink(permalink) || !root || !comments || !share || hasImportButton(root)) continue

        const style = document.createElement("style")
        style.textContent = styles

        const tooltip = document.createElement("rpl-tooltip")
        const attributes = {
            appearance: "inverted",
            placement: "bottom",
            distance: "8",
            trigger: "hover focus-visible",
        }
        for (const [name, value] of Object.entries(attributes)) tooltip.setAttribute(name, value)
        const setLabel = (label: string) => tooltip.setAttribute("content", label)
        const getMediaIndex = () => findIndexSafely(() => findMediaIndex(post))
        const getLink = () => getRedditLink(permalink, getMediaIndex())
        tooltip.append(createImportButton(createTemplate(comments), REDDIT, getLink, setLabel))
        share.after(style, tooltip)
    }
}

export default defineContentScript({
    matches: ["https://www.reddit.com/*"],
    main: () => observePage(addButtons),
})
