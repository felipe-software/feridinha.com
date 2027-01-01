import type { NextRequest } from "next/server"
import { SESSION_COOKIE } from "@/config/cookies"
import { SITES, type Site } from "@/config/sites"
import {
    COUNTRY_HEADER,
    getBrowserLocale,
    isSupportedLocale,
} from "@/i18n/config"
import { DELETE_ACCOUNT_PATH, EXTENSION_PATH } from "@/lib/links"

const LANGUAGE_PARAM = "lang"
const EXTENSION_PARAM = "extension"
const OAUTH_COOKIE = "Token"
const UNKNOWN_COUNTRY = "XX"

const isPortugueseBrowser = (acceptLanguage: string | null) =>
    Boolean(acceptLanguage) && getBrowserLocale(acceptLanguage) === "pt-BR"

const getPathWithoutLocale = ({ nextUrl }: NextRequest) => {
    const [, prefix, ...rest] = nextUrl.pathname.split("/")
    return isSupportedLocale(prefix) ? `/${rest.join("/")}` : nextUrl.pathname
}

const getVisitor = (request: NextRequest) => ({
    country: request.headers.get(COUNTRY_HEADER)?.trim().toUpperCase(),
    acceptLanguage: request.headers.get("accept-language"),
})

const mustStay = (request: NextRequest) => {
    const isPageRequest = ["GET", "HEAD"].includes(request.method)
    const isLoggedIn = request.cookies.has(SESSION_COOKIE) || request.cookies.has(OAUTH_COOKIE)
    const isAppAccountPage = getPathWithoutLocale(request) === DELETE_ACCOUNT_PATH
    return !isPageRequest || isLoggedIn || isAppAccountPage
}

const buildFeridinhaUrl = (request: NextRequest) => {
    const url = new URL(SITES.feridinha.url)
    url.pathname = getPathWithoutLocale(request)
    url.search = request.nextUrl.search
    url.searchParams.set(LANGUAGE_PARAM, "pt-BR")
    return url
}

const hasEnglishParam = ({ nextUrl }: NextRequest) => nextUrl.searchParams.get(LANGUAGE_PARAM) === "en"

const getFeridinhaUrl = (request: NextRequest) => {
    const { country, acceptLanguage } = getVisitor(request)
    if (hasEnglishParam(request)) return

    if (country === "BR" || isPortugueseBrowser(acceptLanguage)) return buildFeridinhaUrl(request)
}

export const getPortugueseRedirect = (request: NextRequest) => {
    if (request.nextUrl.searchParams.get(LANGUAGE_PARAM) !== "pt-BR") return

    const url = request.nextUrl.clone()
    url.pathname = getPathWithoutLocale(request)
    url.searchParams.delete(LANGUAGE_PARAM)
    return url
}

export const getLegacyExtensionRedirect = (request: NextRequest) => {
    const isHome = getPathWithoutLocale(request) === "/"
    if (!isHome || !request.nextUrl.searchParams.has(EXTENSION_PARAM)) return

    const url = request.nextUrl.clone()
    url.pathname = `${url.pathname.replace(/\/$/, "")}${EXTENSION_PATH}`
    url.searchParams.delete(EXTENSION_PARAM)
    return url
}

export const getSiteRedirect = (site: Site, request: NextRequest) => {
    if (site.id === "feridinha") return
    const { country } = getVisitor(request)
    if (!country || country === UNKNOWN_COUNTRY || mustStay(request)) return
    return getFeridinhaUrl(request)
}
