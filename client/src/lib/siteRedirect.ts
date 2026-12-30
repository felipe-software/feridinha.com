import type { NextRequest } from "next/server"
import { SESSION_COOKIE } from "@/config/cookies"
import { SITES, type Site } from "@/config/sites"
import {
    COUNTRY_HEADER,
    getBrowserLocale,
    getRequestLocale,
    isSupportedLocale,
    LOCALE_COOKIE,
} from "@/i18n/config"

const LANGUAGE_PARAM = "lang"
const EXTENSION_PARAM = "extension"
const OAUTH_COOKIE = "Token"
const UNKNOWN_COUNTRY = "XX"
const APP_ACCOUNT_PATH = "/delete-account"

const isPortugueseBrowser = (acceptLanguage: string | null) =>
    Boolean(acceptLanguage) && getBrowserLocale(acceptLanguage) === "pt-BR"

const splitLocale = ({ nextUrl }: NextRequest) => {
    const [, prefix, ...rest] = nextUrl.pathname.split("/")
    if (!isSupportedLocale(prefix)) return { path: nextUrl.pathname }
    return { locale: prefix, path: `/${rest.join("/")}` }
}

const getVisitor = (request: NextRequest) => ({
    country: request.headers.get(COUNTRY_HEADER)?.trim().toUpperCase(),
    localeCookie: request.cookies.get(LOCALE_COOKIE)?.value,
    acceptLanguage: request.headers.get("accept-language"),
})

const mustStay = (request: NextRequest) => {
    const isPageRequest = ["GET", "HEAD"].includes(request.method)
    const isLoggedIn = request.cookies.has(SESSION_COOKIE) || request.cookies.has(OAUTH_COOKIE)
    const isExtensionWelcome = request.nextUrl.searchParams.has(EXTENSION_PARAM)
    const isAppAccountPage = splitLocale(request).path === APP_ACCOUNT_PATH
    return !isPageRequest || isLoggedIn || isExtensionWelcome || isAppAccountPage
}

const buildUrl = (site: Site, request: NextRequest) => {
    const url = new URL(site.url)
    url.pathname = splitLocale(request).path
    url.search = request.nextUrl.search
    return url
}

export const hasEnglishParam = ({ nextUrl }: NextRequest) => nextUrl.searchParams.get(LANGUAGE_PARAM) === "en"

const getTheLittleFUrl = (request: NextRequest) => {
    const { country, localeCookie, acceptLanguage } = getVisitor(request)
    const locale =
        splitLocale(request).locale ?? getRequestLocale({ localeCookie, countryCode: country, acceptLanguage })
    if (country === "BR" || locale !== "en") return

    const url = buildUrl(SITES.thelittlef, request)
    if (isPortugueseBrowser(acceptLanguage)) url.searchParams.set(LANGUAGE_PARAM, "en")
    return url
}

const getFeridinhaUrl = (request: NextRequest) => {
    const { country, localeCookie, acceptLanguage } = getVisitor(request)
    const hasChosenEnglish = localeCookie === "en" || hasEnglishParam(request)
    if (hasChosenEnglish) return

    if (country === "BR" || isPortugueseBrowser(acceptLanguage)) return buildUrl(SITES.feridinha, request)
}

export const getSiteRedirect = (site: Site, request: NextRequest) => {
    const { country } = getVisitor(request)
    if (!country || country === UNKNOWN_COUNTRY || mustStay(request)) return
    return site.id === "feridinha" ? getTheLittleFUrl(request) : getFeridinhaUrl(request)
}
