const saveToken = async () => {
    const stored = localStorage.getItem("token-storage")
    const token = stored && JSON.parse(stored).state?.token
    if (token) await browser.storage.local.set({ token })
    else await browser.storage.local.remove("token")
}

const isPrivate = () => import.meta.env.FIREFOX && browser.extension.inIncognitoContext

const syncToken = async () => {
    if (!isPrivate()) await saveToken()
    document.dispatchEvent(new Event("feridinha:connected"))
}

export default defineContentScript({
    matches: ["https://feridinha.com/*", "https://www.feridinha.com/*"],
    main() {
        void syncToken()
        document.addEventListener("feridinha:connect", () => void syncToken())
        document.addEventListener("visibilitychange", () => void syncToken())
    },
})
