import "@/utils/importButton.css"
import { createImportButton, hasImportButton } from "@/utils/importButton"
import { getTweetLink } from "@/utils/links"
import { observePage } from "@/utils/observePage"
import { TWITTER } from "@/utils/platforms"
import { createTooltip } from "@/utils/tooltip"

const BOOKMARK_SELECTOR = `[data-engagement-action="bookmark"], [data-testid="bookmark"], [data-testid="removeBookmark"]`
const MEDIA_SELECTOR = `video, img[src*="twimg.com/media/"], img[src*="video_thumb"]`
const PERMALINK_SELECTOR = `a[href*="/status/"]:is(:has(time), [id$="-time"])`

const findTweetLink = (article: Element | null) => {
    const permalink = article?.querySelector(PERMALINK_SELECTOR)
    return getTweetLink(permalink?.getAttribute("href") ?? location.pathname)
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
