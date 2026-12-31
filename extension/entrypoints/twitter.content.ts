import { findClosestTo, findIndexSafely } from "@/utils/carousel"
import "@/utils/importButton.css"
import { createImportButton, hasImportButton } from "@/utils/importButton"
import { getTweetLink } from "@/utils/links"
import { observePage } from "@/utils/observePage"
import { TWITTER } from "@/utils/platforms"
import { createTooltip } from "@/utils/tooltip"

const BOOKMARK_SELECTOR = `[data-engagement-action="bookmark"], [data-testid="bookmark"], [data-testid="removeBookmark"]`
const MEDIA_SELECTOR = `video, img[src*="twimg.com/media/"], img[src*="video_thumb"]`
const PERMALINK_SELECTOR = `a[href*="/status/"]:is(:has(time), [id$="-time"])`

const getMediaId = (media: Element) => {
    const url = media.getAttribute(media instanceof HTMLVideoElement ? "poster" : "src")
    return url?.match(/(?:\/media|video_thumb)\/([\w-]+)/)?.[1]
}

const isPlaying = (media: Element) => media instanceof HTMLVideoElement && !media.paused

const getFocus = (strip: Element) => {
    const { left, width } = strip.getBoundingClientRect()
    const hiddenWidth = strip.scrollWidth - strip.clientWidth
    return hiddenWidth > 0 ? left + (width * strip.scrollLeft) / hiddenWidth : left
}

const findStrip = (media: Element, article: Element) => {
    let ancestor = media.parentElement
    while (ancestor && ancestor !== article) {
        if (["auto", "scroll"].includes(getComputedStyle(ancestor).overflowX)) return ancestor
        ancestor = ancestor.parentElement
    }
    return article
}

const findVisibleIndex = (article: Element) => {
    const firstMedia = article.querySelector(MEDIA_SELECTOR)
    if (!firstMedia) return

    const strip = findStrip(firstMedia, article)
    const items = [...strip.querySelectorAll(MEDIA_SELECTOR)].filter(getMediaId)
    const ids = [...new Set(items.map(getMediaId))]
    const current = items.find(isPlaying) ?? findClosestTo(getFocus(strip), items)
    return current && ids.length > 1 ? ids.indexOf(getMediaId(current)) + 1 : undefined
}

const findTweetLink = (article: Element | null) => {
    const permalink = article?.querySelector(PERMALINK_SELECTOR)?.getAttribute("href") ?? location.pathname
    const opened = location.pathname.match(/\/(?:photo|video)\/(\d+)/)
    const isOpened = opened && getTweetLink(permalink) === getTweetLink(location.pathname)
    const visibleIndex = article ? findIndexSafely(() => findVisibleIndex(article)) : undefined
    return getTweetLink(permalink, isOpened ? Number(opened[1]) : visibleIndex)
}

const addButtons = () => {
    for (const bookmark of document.querySelectorAll(BOOKMARK_SELECTOR)) {
        const bar = bookmark.closest("[role=group]")
        if (!bar || hasImportButton(bar)) continue

        const article = bar.closest("article")
        if (article && !article.querySelector(MEDIA_SELECTOR)) continue

        const share = [...bar.querySelectorAll("button")].at(-1)
        if (!share) continue

        const tooltip = createTooltip()
        const button = createImportButton(share, TWITTER, () => findTweetLink(article), tooltip.setLabel)
        tooltip.attachTo(button)
        share.parentElement?.prepend(button)
    }
}

export default defineContentScript({
    matches: ["https://x.com/*", "https://twitter.com/*", "https://mobile.x.com/*", "https://mobile.twitter.com/*"],
    main: () => observePage(addButtons),
})
