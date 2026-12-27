import { FaChrome, FaFirefoxBrowser } from "react-icons/fa6"

const STORES = [
    { browser: "Chrome", url: process.env.NEXT_PUBLIC_CHROME_EXTENSION_URL, Icon: FaChrome },
    { browser: "Firefox", url: process.env.NEXT_PUBLIC_FIREFOX_EXTENSION_URL, Icon: FaFirefoxBrowser },
]

export const PUBLISHED_STORES = STORES.filter(({ url }) => url)

const isFirefox = () => navigator.userAgent.includes("Firefox/")
const isPhone = () => /Android|Mobile/.test(navigator.userAgent)

export const canInstallExtension = () => isFirefox() || !isPhone()

export const getBrowserStoreUrl = () => {
    if (!canInstallExtension()) return
    const isChromium = navigator.userAgent.includes("Chrome/")
    const browser = isFirefox() ? "Firefox" : isChromium && "Chrome"
    return PUBLISHED_STORES.find((store) => store.browser === browser)?.url
}
