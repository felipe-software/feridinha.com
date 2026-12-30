import type { AppLocale } from "@/i18n/config"

const MAIN_DOMAIN = "feridinha.com"
const THELITTLEF_DOMAIN = "thelittlef.com"

export type SiteId = "feridinha" | "thelittlef"

type SiteOptions = {
    id: SiteId
    name: string
    wordmark: string
    domain: string
    locales: readonly AppLocale[]
    hasSync: boolean
    hasCommunityHighlight: boolean
    manifest: string
    socialImage: { path: string; width: number; height: number }
}

const createSite = (options: SiteOptions) => {
    const toSiteUrl = (url = "") => url.replaceAll(MAIN_DOMAIN, options.domain)
    const filesUrl = toSiteUrl(process.env.NEXT_PUBLIC_STATIC_URL)

    return {
        ...options,
        toSiteUrl,
        filesUrl,
        url: `https://${options.domain}`,
        apiUrl: toSiteUrl(process.env.NEXT_PUBLIC_API_URL),
        cdnUrl: toSiteUrl(process.env.NEXT_PUBLIC_CDN_URL) || filesUrl,
        assetsUrl: `https://c.${options.domain}`,
        cookieDomain: toSiteUrl(process.env.NEXT_PUBLIC_COOKIE_DOMAIN),
    }
}

export type Site = ReturnType<typeof createSite>

export const SITES: Record<SiteId, Site> = {
    feridinha: createSite({
        id: "feridinha",
        name: "Feridinha",
        wordmark: "Feridinha.com",
        domain: MAIN_DOMAIN,
        locales: ["pt-BR", "en"],
        hasSync: true,
        hasCommunityHighlight: true,
        manifest: "/site.webmanifest",
        socialImage: { path: "/banner.png", width: 620, height: 349 },
    }),
    thelittlef: createSite({
        id: "thelittlef",
        name: "The Little F",
        wordmark: "TheLittleF.com",
        domain: THELITTLEF_DOMAIN,
        locales: ["en"],
        hasSync: false,
        hasCommunityHighlight: false,
        manifest: "/thelittlef.webmanifest",
        socialImage: { path: "/android-chrome-512x512.png", width: 512, height: 512 },
    }),
}

export const LOCALE_SITES: Record<AppLocale, Site> = {
    "pt-BR": SITES.feridinha,
    en: SITES.thelittlef,
}

export const getSiteByHost = (host: string | null | undefined): Site => {
    const hostname = host?.split(":")[0].toLowerCase() ?? ""
    return hostname.split(".").includes("thelittlef") ? SITES.thelittlef : SITES.feridinha
}

export const getBrowserSite = () =>
    getSiteByHost(typeof window === "undefined" ? undefined : window.location.hostname)
