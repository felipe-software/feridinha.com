export const observePage = (scan: () => void) => {
    let isScheduled = false
    const schedule = () => {
        if (isScheduled) return
        isScheduled = true
        requestAnimationFrame(() => {
            isScheduled = false
            scan()
        })
    }
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true })
    schedule()
}
