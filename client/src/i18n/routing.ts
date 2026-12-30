import { defineRouting } from "next-intl/routing"
import { SITES, type Site, type SiteId } from "@/config/sites"
import { LOCALE_COOKIE } from "@/i18n/config"

const createRouting = ({ locales }: Site) =>
    defineRouting({
        locales,
        defaultLocale: locales[0],
        localePrefix: "as-needed",
        // Public pages emit canonical and hreflang links through localized metadata.
        // Avoid duplicate HTTP Link headers that use the request host (e.g. localhost).
        alternateLinks: false,
        localeCookie: {
            name: LOCALE_COOKIE,
            maxAge: 60 * 60 * 24 * 365,
            sameSite: "lax",
            path: "/",
        },
    })

export const SITE_ROUTING: Record<SiteId, ReturnType<typeof createRouting>> = {
    feridinha: createRouting(SITES.feridinha),
    thelittlef: createRouting(SITES.thelittlef),
}

export const routing = SITE_ROUTING.feridinha
