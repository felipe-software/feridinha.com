import { describe, expect, mock, test } from "bun:test"
import { metadata as albumMetadata } from "@/app/[locale]/album/layout"
import { metadata as createReviewMetadata } from "@/app/[locale]/create-review/layout"
import { metadata as dashboardMetadata } from "@/app/[locale]/dashboard/layout"
import { metadata as deleteMetadata } from "@/app/[locale]/delete/layout"
import { metadata as muralMetadata } from "@/app/[locale]/mural/layout"
import { SEO_REDIRECTS } from "@/config/seoRedirects"
import { getSiteByHost, SITES } from "@/config/sites"
import { getCanonicalLocaleHref, getLocaleSwitchHref, getVisitorLocaleHref } from "@/i18n/switchLocale"
import {
    buildPageMetadata,
    getSitemapEntries,
    getTermsUrl,
    NO_INDEX_ROBOTS,
    type PublicSeoPage,
    type SeoLocale,
} from "@/lib/seo"

const expectedPages: Array<{
    page: PublicSeoPage
    locale: SeoLocale
    title: string
    description: string
    canonical: string
}> = [
    {
        page: "home",
        locale: "pt-BR",
        title: "Feridinha - Upload de arquivo grátis",
        description: "Faça upload de arquivos de até 100MB gratuitamente. Rápido, fácil e seguro.",
        canonical: "https://feridinha.com/",
    },
    {
        page: "home",
        locale: "en",
        title: "Feridinha - Free File Upload",
        description: "Upload files up to 100MB for free. Fast, easy and secure.",
        canonical: "https://thelittlef.com/",
    },
    {
        page: "faq",
        locale: "pt-BR",
        title: "Dúvidas sobre Upload de Arquivos | Feridinha",
        description: "Respostas sobre uploads, exclusão de arquivos, privacidade e funcionamento do Feridinha.",
        canonical: "https://feridinha.com/faq",
    },
    {
        page: "faq",
        locale: "en",
        title: "File Upload FAQ | Feridinha",
        description: "Answers about file uploads, deletion, privacy and how Feridinha works.",
        canonical: "https://thelittlef.com/faq",
    },
    {
        page: "tutorial",
        locale: "pt-BR",
        title: "Upload com Chatterino e ShareX | Feridinha",
        description: "Aprenda a configurar uploads no Chatterino, ShareX, DankChat e outros aplicativos.",
        canonical: "https://feridinha.com/tutorial",
    },
    {
        page: "tutorial",
        locale: "en",
        title: "File Upload Setup for Chatterino and ShareX | Feridinha",
        description: "Learn how to configure file uploads for Chatterino, ShareX, DankChat and other apps.",
        canonical: "https://thelittlef.com/tutorial",
    },
]

describe("public SEO metadata", () => {
    for (const expected of expectedPages) {
        test(`${expected.locale} ${expected.page} has localized indexable metadata`, () => {
            const metadata = buildPageMetadata(expected.page, expected.locale, SITES.feridinha)
            const openGraph = metadata.openGraph as {
                url: string
                locale: string
                alternateLocale: string[]
                images: Array<{ url: string; width: number; height: number }>
            }

            expect(metadata.title).toBe(expected.title)
            expect(metadata.description).toBe(expected.description)
            expect(metadata.alternates?.canonical).toBe(expected.canonical)
            const pathname = expected.page === "home" ? "/" : `/${expected.page}`
            expect(metadata.alternates?.languages).toEqual({
                "pt-BR": `https://feridinha.com${pathname}`,
                pt: `https://feridinha.com${pathname}`,
                en: `https://thelittlef.com${pathname}`,
                "x-default": `https://thelittlef.com${pathname}`,
            })
            expect(metadata.robots).toMatchObject({
                index: true,
                follow: true,
            })
            expect(openGraph.url).toBe(expected.canonical)
            expect(openGraph.locale).toBe(expected.locale === "pt-BR" ? "pt_BR" : "en_US")
            expect(openGraph.alternateLocale).toEqual([
                expected.locale === "pt-BR" ? "en_US" : "pt_BR",
            ])
            expect(openGraph.images[0]).toMatchObject({
                url: "/banner.png",
                width: 620,
                height: 349,
            })
        })
    }
})

describe("crawler policy and public URL inventory", () => {
    test("the safe policy used by private segments is noindex, nofollow", () => {
        expect(NO_INDEX_ROBOTS).toEqual({
            index: false,
            follow: false,
            googleBot: {
                index: false,
                follow: false,
            },
        })
        expect(albumMetadata.robots).toEqual(NO_INDEX_ROBOTS)
        expect(createReviewMetadata.robots).toEqual(NO_INDEX_ROBOTS)
        expect(dashboardMetadata.robots).toEqual(NO_INDEX_ROBOTS)
        expect(deleteMetadata.robots).toEqual(NO_INDEX_ROBOTS)
        expect(muralMetadata.robots).toEqual(NO_INDEX_ROBOTS)
    })

    test("each sitemap contains only the canonical URLs of its domain", () => {
        expect(getSitemapEntries(SITES.feridinha).map(({ url }) => url)).toEqual([
            "https://feridinha.com/",
            "https://feridinha.com/faq",
            "https://feridinha.com/tutorial",
            "https://feridinha.com/termos-de-servico.html",
        ])
        expect(getSitemapEntries(SITES.thelittlef).map(({ url }) => url)).toEqual([
            "https://thelittlef.com/",
            "https://thelittlef.com/faq",
            "https://thelittlef.com/tutorial",
            "https://thelittlef.com/terms-of-service.html",
        ])
    })

    test("robots announces the sitemap of the requested domain", async () => {
        let host = ""
        mock.module("next/headers", () => ({ headers: async () => new Headers({ host }) }))
        const { default: robots } = await import("@/app/robots")

        for (host of ["feridinha.com", "thelittlef.com"]) {
            expect(await robots()).toEqual({
                rules: { userAgent: "*", allow: "/" },
                sitemap: `https://${host}/sitemap.xml`,
            })
        }
    })
})

describe("site selection by host", () => {
    test("only thelittlef hosts select the English site", () => {
        for (const host of ["thelittlef.com", "www.thelittlef.com", "TheLittleF.com:3000", "thelittlef.localhost"]) {
            expect(getSiteByHost(host).id, host).toBe("thelittlef")
        }
        for (const host of ["feridinha.com", "localhost:3000", "notthelittlef.com", "", null, undefined]) {
            expect(getSiteByHost(host).id, String(host)).toBe("feridinha")
        }
    })

    test("thelittlef.com metadata uses its own brand", () => {
        const metadata = buildPageMetadata("home", "en", SITES.thelittlef)
        expect(metadata.title).toBe("The Little F - Free File Upload")
        expect(JSON.stringify(metadata.openGraph)).not.toContain("Feridinha")
    })
})

describe("SEO redirects and localized external documents", () => {
    test("all legacy aliases are permanent", () => {
        expect(SEO_REDIRECTS).toEqual([
            { source: "/links", destination: "/faq", permanent: true },
            { source: "/en/links", destination: "/en/faq", permanent: true },
            { source: "/chatterino", destination: "/tutorial", permanent: true },
            { source: "/en/chatterino", destination: "/en/tutorial", permanent: true },
            {
                source: "/termos-de-servico",
                destination: "/termos-de-servico.html",
                permanent: true,
            },
            {
                source: "/en/termos-de-servico",
                destination: "/termos-de-servico-en.html",
                permanent: true,
            },
            {
                source: "/terms-of-service",
                destination: "/terms-of-service.html",
                permanent: true,
            },
        ])
    })

    test("terms links follow the current locale", () => {
        expect(getTermsUrl("pt-BR", SITES.feridinha)).toBe("/termos-de-servico.html")
        expect(getTermsUrl("en", SITES.feridinha)).toBe("/termos-de-servico-en.html")
        expect(getTermsUrl("en", SITES.thelittlef)).toBe("/terms-of-service.html")
    })

    test("locale switching preserves the entire query string", () => {
        expect(getLocaleSwitchHref("/tutorial", "?source=sharex&step=2")).toBe(
            "/tutorial?source=sharex&step=2",
        )
        expect(getLocaleSwitchHref("/faq", "")).toBe("/faq")
    })

    test("the closed language menu links to the other domain and the open one follows the visitor", () => {
        const english = { site: SITES.feridinha, locale: "en", pathname: "/faq" } as const
        const portuguese = { site: SITES.thelittlef, locale: "pt-BR", pathname: "/faq" } as const

        expect(getCanonicalLocaleHref(english)).toBe("https://thelittlef.com/faq")
        expect(getVisitorLocaleHref(english)).toBe("/faq")
        expect(getCanonicalLocaleHref({ ...english, locale: "pt-BR" })).toBe("/faq")
        expect(getCanonicalLocaleHref(portuguese)).toBe("https://feridinha.com/faq")
        expect(getVisitorLocaleHref(portuguese)).toBe("https://feridinha.com/pt-BR/faq")
    })

    test("static terms pages declare localized canonical and hreflang metadata", async () => {
        const pt = await Bun.file("public/termos-de-servico.html").text()
        const en = await Bun.file("src/legal/terms-of-service.html").text()

        expect(pt).toContain('rel="canonical" href="https://feridinha.com/termos-de-servico.html"')
        expect(en).toContain('rel="canonical" href="https://thelittlef.com/terms-of-service.html"')
        expect(pt).toContain('hreflang="en" href="https://thelittlef.com/terms-of-service.html"')
        expect(en).toContain('hreflang="pt-BR" href="https://feridinha.com/termos-de-servico.html"')
        expect(pt).not.toContain("window.location.replace")
        expect(en).toContain('href="{{faqPath}}"')
    })
})
