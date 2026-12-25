import "@/utils/importButton.css"
import { BUTTON_SELECTOR, createImportButton } from "@/utils/importButton"
import { getInstagramLink } from "@/utils/links"
import { requestMediaId, toShortcode } from "@/utils/mediaId"
import { observePage } from "@/utils/observePage"

const SAVE_SELECTOR = `svg polygon[points^="20 21 12 13.44"], svg path[d^="M20 22a.999"]`
const SHARE_SELECTOR = `svg polygon[points^="11.698 20.334"], svg path[d^="M13.973 20.046"]`
const COMMENT_SELECTOR = `svg path[d^="M20.656 17.008"]`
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

const findBar = (shareButton: Element) => {
    if (isStoryPage()) return shareButton.parentElement

    const findBarWith = (selector: string) =>
        findAncestor(shareButton, (ancestor) => !!ancestor.querySelector(selector), MAX_BAR_DEPTH)
    return findBarWith(SAVE_SELECTOR) ?? findBarWith(COMMENT_SELECTOR)
}

const addButton = (share: Element) => {
    const shareButton = share.closest("[role=button], button")
    if (!shareButton) return

    const bar = findBar(shareButton)
    if (!bar || bar.querySelector(BUTTON_SELECTOR)) return

    const button: HTMLElement = createImportButton(shareButton, () => findPostLink(button, shareButton))
    const saveIcon = bar.querySelector(SAVE_SELECTOR)
    const save = [...bar.querySelectorAll("[role=button], button")].find((element) => element.contains(saveIcon))
    const isColumn = getComputedStyle(bar).flexDirection === "column"

    if (!save || isColumn) {
        const item = [...bar.children].find((child) => child.contains(shareButton))!
        button.style.margin = getComputedStyle(item).margin
        item.after(button)
        return
    }
    save.before(button)
    Object.assign(save.parentElement!.style, { display: "flex", alignItems: "center" })
    button.style.marginInlineEnd = "0.5rem"
}

const addButtons = () => {
    for (const share of document.querySelectorAll(SHARE_SELECTOR)) addButton(share)
}

export default defineContentScript({
    matches: ["https://www.instagram.com/*"],
    main: () => observePage(addButtons),
})
