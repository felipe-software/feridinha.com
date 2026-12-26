import "@/utils/importButton.css"
import { createImportButton, hasImportButton } from "@/utils/importButton"
import { getInstagramLink } from "@/utils/links"
import { requestMediaId, toShortcode } from "@/utils/mediaId"
import { observePage } from "@/utils/observePage"
import { INSTAGRAM } from "@/utils/platforms"

const SHARE_SELECTOR = `svg polygon[points^="11.698 20.334"], svg path[d^="M13.973 20.046"]`
const COMMENT_OR_SAVE_SELECTOR = `svg path[d^="M20.656 17.008"], svg polygon[points^="20 21 12 13.44"], svg path[d^="M20 22a.999"]`
const MAX_BAR_DEPTH = 4

const findAncestor = (element: Element, matches: (ancestor: Element) => boolean, maxDepth = Infinity) => {
    let ancestor = element.parentElement
    for (let depth = 0; ancestor && depth < maxDepth; depth++) {
        if (matches(ancestor)) return ancestor
        ancestor = ancestor.parentElement
    }
    return null
}

const isStoryPage = () => /^\/stories\/(?!highlights\/)/.test(location.pathname)

const findPostLink = (button: Element, shareButton: Element) => {
    const mediaId = requestMediaId(shareButton)
    if (mediaId)
        return getInstagramLink(isStoryPage() ? `${location.pathname}/${mediaId}` : `/p/${toShortcode(mediaId)}`)

    const pageLink = getInstagramLink(location.pathname)
    if (pageLink || isStoryPage()) return pageLink

    const permalinks = "a[href*='/p/']:has(time), a[href*='/reel/']:has(time)"
    const post = findAncestor(button, (ancestor) => !!ancestor.querySelector(permalinks))
    return getInstagramLink(post?.querySelector(permalinks)?.getAttribute("href") ?? "")
}

const getOptions = (group: Element) => [...group.children].filter((child) => child.querySelector("svg"))

const findGroup = (shareButton: Element) => {
    if (isStoryPage()) return shareButton.parentElement

    const isInPost = (ancestor: Element) => !!ancestor.querySelector(COMMENT_OR_SAVE_SELECTOR)
    if (!findAncestor(shareButton, isInPost, MAX_BAR_DEPTH)) return null
    return findAncestor(shareButton, (ancestor) => getOptions(ancestor).length > 1)
}

const addButton = (share: Element) => {
    const shareButton = share.closest("[role=button], button")
    if (!shareButton) return

    const group = findGroup(shareButton)
    if (!group || hasImportButton(group)) return

    const isColumn = getComputedStyle(group).flexDirection === "column"
    const neighbor = isColumn
        ? getOptions(group).at(-1)
        : [...group.children].find((child) => child.contains(shareButton))
    if (!neighbor) return

    const button: HTMLElement = createImportButton(shareButton, INSTAGRAM, () => findPostLink(button, shareButton))
    if (isColumn) button.style.marginBottom = getComputedStyle(neighbor).marginBottom
    neighbor.after(button)
}

const addButtons = () => {
    for (const share of document.querySelectorAll(SHARE_SELECTOR)) addButton(share)
}

export default defineContentScript({
    matches: ["https://www.instagram.com/*"],
    main: () => observePage(addButtons),
})
