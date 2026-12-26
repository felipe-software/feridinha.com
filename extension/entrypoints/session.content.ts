import { getSettings, saveSettings } from "@/utils/settings"

const saveToken = async () => {
    const stored = localStorage.getItem("token-storage")
    const token = stored && JSON.parse(stored).state?.token
    if (token) await browser.storage.local.set({ token })
    else await browser.storage.local.remove("token")
}

const isPrivate = () => import.meta.env.FIREFOX && browser.extension.inIncognitoContext

const announce = async () => {
    const detail = JSON.stringify(await getSettings())
    document.dispatchEvent(new CustomEvent("feridinha:connected", { detail }))
}

const syncToken = async () => {
    if (!isPrivate()) await saveToken()
    await announce()
}

const updateSettings = async (event: Event) => {
    await saveSettings(JSON.parse((event as CustomEvent<string>).detail))
    await announce()
}

export default defineContentScript({
    matches: ["https://feridinha.com/*", "https://www.feridinha.com/*"],
    main() {
        void syncToken()
        document.addEventListener("feridinha:connect", () => void syncToken())
        document.addEventListener("feridinha:settings", (event) => void updateSettings(event))
        document.addEventListener("visibilitychange", () => void syncToken())
    },
})
