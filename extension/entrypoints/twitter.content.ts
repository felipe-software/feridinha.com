import "@/utils/importButton.css"
import { BUTTON_SELECTOR, createImportButton } from "@/utils/importButton"
import { getTweetLink } from "@/utils/links"
import { observePage } from "@/utils/observePage"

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
        if (!bar || bar.querySelector(BUTTON_SELECTOR)) continue

        const article = bar.closest("article")
        if (article && !article.querySelector(MEDIA_SELECTOR)) continue

        const share = [...bar.querySelectorAll("button")].at(-1)
        if (!share) continue
        share.before(createImportButton(share, () => findTweetLink(article)))
    }
}

export default defineContentScript({
    matches: ["https://x.com/*", "https://twitter.com/*", "https://mobile.x.com/*", "https://mobile.twitter.com/*"],
    main: () => observePage(addButtons),
})
