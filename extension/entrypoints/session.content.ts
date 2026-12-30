import { ONBOARDING_PATH, SESSION_COOKIE } from "@/utils/config"
import { getSettings, saveSettings } from "@/utils/settings"
import { getSession, getSiteByHost, removeToken, saveSession } from "@/utils/site"

const getCookieToken = () => {
    const prefix = `${SESSION_COOKIE}=`
    const cookie = document.cookie.split("; ").find((entry) => entry.startsWith(prefix))
    return cookie && decodeURIComponent(cookie.slice(prefix.length))
}

const getDeprecatedStorageToken = (): string | undefined => {
    const stored = localStorage.getItem("token-storage")
    return stored && JSON.parse(stored).state?.token
}

const isOnboardingPage = () => location.pathname.replace(/\/$/, "").endsWith(ONBOARDING_PATH)

const saveSiteSession = async () => {
    const site = getSiteByHost(location.hostname).id
    const token = getCookieToken() || getDeprecatedStorageToken()
    const stored = await getSession()
    const hasOtherSiteToken = !!stored.token && stored.site.id !== site

    if (token) {
        if (isOnboardingPage() || !hasOtherSiteToken) await saveSession({ site, token })
        return
    }
    if (hasOtherSiteToken) return
    if (stored.token) await removeToken()
    if (isOnboardingPage()) await saveSession({ site })
}

const isPrivate = () => import.meta.env.FIREFOX && browser.extension.inIncognitoContext

const announce = async () => {
    const detail = JSON.stringify(await getSettings())
    document.dispatchEvent(new CustomEvent("feridinha:connected", { detail }))
}

const syncToken = async () => {
    if (!isPrivate()) await saveSiteSession()
    await announce()
}

const updateSettings = async (event: Event) => {
    await saveSettings(JSON.parse((event as CustomEvent<string>).detail))
    await announce()
}

export default defineContentScript({
    matches: ["https://feridinha.com/*", "https://www.feridinha.com/*", "https://thelittlef.com/*"],
    main() {
        syncToken()
        document.addEventListener("feridinha:connect", () => syncToken())
        document.addEventListener("feridinha:settings", (event) => updateSettings(event))
        document.addEventListener("visibilitychange", () => syncToken())
    },
})
