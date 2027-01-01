import createMiddleware from "next-intl/middleware"
import { NextRequest, NextResponse } from "next/server"
import { POSTHOG_PROXY_PATH } from "@/config/posthog"
import { COUNTRY_HEADER, getRequestLocale, isSupportedLocale, LOCALE_COOKIE } from "@/i18n/config"
import { getSiteByHost } from "@/config/sites"
import { SITE_ROUTING } from "@/i18n/routing"
import { getLegacyExtensionRedirect, getPortugueseRedirect, getSiteRedirect } from "@/lib/siteRedirect"

const handleI18nRouting = createMiddleware(SITE_ROUTING.feridinha)
const handleTheLittleFRouting = createMiddleware(SITE_ROUTING.thelittlef)

const LOCALE_COOKIE_OPTIONS = { sameSite: "lax", maxAge: 60 * 60 * 24 * 365, path: "/" } as const

const redirectWithoutCache = (url: URL) => {
    const response = NextResponse.redirect(url)
    response.headers.set("cache-control", "private, no-store")
    return response
}

const redirectInPortuguese = (url: URL) => {
    const response = redirectWithoutCache(url)
    response.cookies.set(LOCALE_COOKIE, "pt-BR", LOCALE_COOKIE_OPTIONS)
    return response
}

const forwardWithoutCookies = (request: NextRequest) => {
    const headers = new Headers(request.headers)
    headers.delete("cookie")
    return NextResponse.next({ request: { headers } })
}

export function proxy(request: NextRequest) {
    if (request.nextUrl.pathname.startsWith(`${POSTHOG_PROXY_PATH}/`)) return forwardWithoutCookies(request)

    const extensionRedirect = getLegacyExtensionRedirect(request)
    if (extensionRedirect) return redirectWithoutCache(extensionRedirect)

    const site = getSiteByHost(request.headers.get("host") ?? request.nextUrl.host)
    const siteRedirect = getSiteRedirect(site, request)
    if (siteRedirect) return redirectWithoutCache(siteRedirect)
    if (site.id === "thelittlef") return handleTheLittleFRouting(request)

    const portugueseRedirect = getPortugueseRedirect(request)
    if (portugueseRedirect) return redirectInPortuguese(portugueseRedirect)

    const localeCookie = request.cookies.get(LOCALE_COOKIE)?.value
    const pathnameLocale = request.nextUrl.pathname.split("/")[1]
    const hasExplicitLocale = isSupportedLocale(pathnameLocale)

    if (!hasExplicitLocale && !isSupportedLocale(localeCookie)) {
        const detectedLocale = getRequestLocale({
            localeCookie,
            countryCode: request.headers.get(COUNTRY_HEADER),
            acceptLanguage: request.headers.get("accept-language"),
        })

        request.cookies.set(LOCALE_COOKIE, detectedLocale)
        const response = handleI18nRouting(request)
        response.cookies.set(LOCALE_COOKIE, detectedLocale, LOCALE_COOKIE_OPTIONS)
        return response
    }

    return handleI18nRouting(request)
}

export const config = {
    matcher: ["/((?!api|faro|_next|_vercel|.*\\..*).*)", "/faro/:path*"],
}
