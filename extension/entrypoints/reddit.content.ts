import styles from "@/utils/importButton.css?inline"
import { BUTTON_SELECTOR, createImportButton } from "@/utils/importButton"
import { getRedditLink } from "@/utils/links"
import { observePage } from "@/utils/observePage"

const MEDIA_POST_SELECTOR = ["image", "video", "gif", "gallery"]
    .map((type) => `shreddit-post[post-type="${type}"]`)
    .join()

const createTemplate = (comments: Element) => {
    const template = document.createElement("button")
    template.type = "button"
    template.className = comments.className
    template.append(comments.querySelector("svg")!.cloneNode())
    return template
}

const addButtons = () => {
    for (const post of document.querySelectorAll(MEDIA_POST_SELECTOR)) {
        const link = getRedditLink(post.getAttribute("permalink") ?? "")
        const root = post.shadowRoot
        const comments = root?.querySelector(`[data-action-bar-action="comments"]:has(svg)`)
        const share = root?.querySelector(`slot[name="share-button"]`)
        if (!link || !root || !comments || !share || root.querySelector(BUTTON_SELECTOR)) continue

        const style = document.createElement("style")
        style.textContent = styles
        share.before(
            style,
            createImportButton(createTemplate(comments), () => link),
        )
    }
}

export default defineContentScript({
    matches: ["https://www.reddit.com/*"],
    main: () => observePage(addButtons),
})
