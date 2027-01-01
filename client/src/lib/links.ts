import type { AppLocale } from "@/i18n/config"

export const GITHUB_PROFILE_URL = "https://github.com/felipe-software"
export const GITHUB_REPOSITORY_URL =
    "https://github.com/felipe-software/feridinha.com"
export const DELETE_ACCOUNT_PATH = "/delete-account"
export const INSTALL_PATH = "/extension"
export const EXTENSION_PATH = "/extension/installed"
export const getChromeStoreUrl = (locale: AppLocale) =>
    `https://chromewebstore.google.com/detail/the-little-f-social-media/jkbnnlmhchnebfoodnnpkniehlemffal?hl=${locale}`
export const getFirefoxStoreUrl = (locale: AppLocale) =>
    `https://addons.mozilla.org/${locale}/firefox/addon/feridinha-com/`
export const getPlayStoreUrl = (locale: AppLocale) =>
    `https://play.google.com/store/apps/details?id=com.feridinha.app&hl=${locale}`
