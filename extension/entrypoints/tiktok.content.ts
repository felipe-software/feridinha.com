import "@/utils/importButton.css"
import { createImportButton, hasImportButton } from "@/utils/importButton"
import { getTikTokLink } from "@/utils/links"
import { requestMediaId } from "@/utils/mediaId"
import { observePage } from "@/utils/observePage"
import { TIKTOK } from "@/utils/platforms"

const SHARE_SELECTOR = `[data-e2e="share-icon"]`

// TikTok sizes these buttons through [data-e2e$="-icon"], so the copy keeps that suffix.
const createTemplate = (item: Element) => {
    const template = item.cloneNode(true) as Element
    for (const element of template.querySelectorAll<HTMLElement>("[data-e2e]")) {
        element.dataset.e2e = element.dataset.e2e!.replace("share", "feridinha")
    }
    return template
}

const findVideoLink = (share: Element) => {
    const id = requestMediaId(share)
    return getTikTokLink(id ? `/@_/video/${id}` : location.pathname)
}

const addButtons = () => {
    for (const share of document.querySelectorAll(SHARE_SELECTOR)) {
        const item = share.parentElement
        if (!item?.parentElement || hasImportButton(item.parentElement)) continue

        item.after(createImportButton(createTemplate(item), TIKTOK, () => findVideoLink(share)))
    }
}

export default defineContentScript({
    matches: ["https://www.tiktok.com/*"],
    main: () => observePage(addButtons),
})
