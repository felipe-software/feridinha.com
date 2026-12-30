import { loadSiteName } from "@/utils/siteName"

export const observePage = async (scan: () => void) => {
    await loadSiteName()
    let isScheduled = false
    const schedule = () => {
        if (!browser.runtime?.id) return observer.disconnect()
        if (isScheduled) return
        isScheduled = true
        requestAnimationFrame(() => {
            isScheduled = false
            scan()
        })
    }
    const observer = new MutationObserver(schedule)
    observer.observe(document.documentElement, { childList: true, subtree: true })
    schedule()
}
