const syncToken = async () => {
    const stored = localStorage.getItem("token-storage")
    const token = stored && JSON.parse(stored).state?.token
    if (token) await browser.storage.local.set({ token })
    else await browser.storage.local.remove("token")
}

export default defineContentScript({
    matches: ["https://feridinha.com/*", "https://www.feridinha.com/*"],
    main() {
        void syncToken()
        document.addEventListener("visibilitychange", () => void syncToken())
    },
})
