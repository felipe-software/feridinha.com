import { SESSION_COOKIE } from "@/utils/config"
import { getSettings, saveSettings } from "@/utils/settings"

const getCookieToken = () => {
    const prefix = `${SESSION_COOKIE}=`
    const cookie = document.cookie.split("; ").find((entry) => entry.startsWith(prefix))
    return cookie && decodeURIComponent(cookie.slice(prefix.length))
}

const getDeprecatedStorageToken = (): string | undefined => {
    const stored = localStorage.getItem("token-storage")
    return stored && JSON.parse(stored).state?.token
}

const saveToken = async () => {
    const token = getCookieToken() || getDeprecatedStorageToken()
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
        syncToken()
        document.addEventListener("feridinha:connect", () => syncToken())
        document.addEventListener("feridinha:settings", (event) => updateSettings(event))
        document.addEventListener("visibilitychange", () => syncToken())
    },
})
