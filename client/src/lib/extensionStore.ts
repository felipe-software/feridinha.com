import type { AppLocale } from "@/i18n/config"
import { getChromeStoreUrl, getFirefoxStoreUrl, PLAY_STORE_URL } from "@/lib/links"

const STORES = [
    { platform: "Chrome", getUrl: getChromeStoreUrl, logo: "/logo/chrome.svg" },
    { platform: "Firefox", getUrl: getFirefoxStoreUrl, logo: "/logo/firefox.svg" },
    { platform: "Android", getUrl: () => PLAY_STORE_URL, logo: "/logo/google-play.svg" },
] as const

const PLATFORM_AGENTS = [
    { platform: "Firefox", agent: "Firefox/" },
    { platform: "Android", agent: "Android" },
    { platform: "Chrome", agent: "Chrome/" },
]

export const canInstallHere = () => navigator.userAgent.includes("Android") || !navigator.userAgent.includes("Mobile")

export const getStores = (locale: AppLocale) => {
    const current = PLATFORM_AGENTS.find(({ agent }) => navigator.userAgent.includes(agent))?.platform
    const stores = STORES.map((store) => ({
        ...store,
        url: store.getUrl(locale),
        isCurrent: store.platform === current,
    }))
    const getOrder = ({ platform, isCurrent }: (typeof stores)[number]) => {
        if (platform === "Android") return 2
        return isCurrent ? 0 : 1
    }
    return stores.toSorted((a, b) => getOrder(a) - getOrder(b))
}
