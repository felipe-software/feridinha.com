import type { Metadata } from "next"
import { SITES, type Site } from "@/config/sites"
import type { AppLocale } from "@/i18n/config"

export type SeoLocale = AppLocale
export type PublicSeoPage = "home" | "faq" | "tutorial" | "deleteAccount"

type SeoPageConfig = {
    title: string
    description: string
}

export const NO_INDEX_ROBOTS: Metadata["robots"] = {
    index: false,
    follow: false,
    googleBot: {
        index: false,
        follow: false,
    },
}

const getPageConfig = (
    page: PublicSeoPage,
    locale: SeoLocale,
    name: string,
): SeoPageConfig => {
    const pages: Record<SeoLocale, Record<PublicSeoPage, SeoPageConfig>> = {
        "pt-BR": {
            home: {
                title: `${name} - Upload de arquivo grátis`,
                description: "Faça upload de arquivos de até 100MB gratuitamente. Rápido, fácil e seguro.",
            },
            faq: {
                title: `Dúvidas sobre Upload de Arquivos | ${name}`,
                description: `Respostas sobre uploads, exclusão de arquivos, privacidade e funcionamento do ${name}.`,
            },
            tutorial: {
                title: `Upload com Chatterino e ShareX | ${name}`,
                description: "Aprenda a configurar uploads no Chatterino, ShareX, DankChat e outros aplicativos.",
            },
            deleteAccount: {
                title: `Excluir conta | ${name}`,
                description: `Exclua sua conta do ${name} e todos os dados ligados a ela.`,
            },
        },
        en: {
            home: {
                title: `${name} - Free File Upload`,
                description: "Upload files up to 100MB for free. Fast, easy and secure.",
            },
            faq: {
                title: `File Upload FAQ | ${name}`,
                description: `Answers about file uploads, deletion, privacy and how ${name} works.`,
            },
            tutorial: {
                title: `File Upload Setup for Chatterino and ShareX | ${name}`,
                description: "Learn how to configure file uploads for Chatterino, ShareX, DankChat and other apps.",
            },
            deleteAccount: {
                title: `Delete Account | ${name}`,
                description: `Delete your ${name} account and all the data linked to it.`,
            },
        },
    }

    return pages[locale][page]
}

const PAGE_PATHS: Record<PublicSeoPage, string> = {
    home: "/",
    faq: "/faq",
    tutorial: "/tutorial",
    deleteAccount: "/delete-account",
}

const TERMS_PATHS: Record<SeoLocale, string> = {
    "pt-BR": "/termos-de-servico.html",
    en: "/terms-of-service.html",
}

const CANONICAL_SITES: Record<SeoLocale, Site> = {
    "pt-BR": SITES.feridinha,
    en: SITES.thelittlef,
}

const absoluteUrl = (pathname: string, site: Site) => new URL(pathname, site.url).toString()

const getLanguageUrls = (paths: Record<SeoLocale, string>) => {
    const ptUrl = absoluteUrl(paths["pt-BR"], CANONICAL_SITES["pt-BR"])
    const enUrl = absoluteUrl(paths.en, CANONICAL_SITES.en)

    return {
        "pt-BR": ptUrl,
        pt: ptUrl,
        en: enUrl,
        "x-default": enUrl,
    }
}

const getPageUrls = (page: PublicSeoPage) =>
    getLanguageUrls({ "pt-BR": PAGE_PATHS[page], en: PAGE_PATHS[page] })

export const getSitemapEntries = (site: Site) => {
    const [locale] = site.locales
    const pages = [getPageUrls("home"), getPageUrls("faq"), getPageUrls("tutorial"), getLanguageUrls(TERMS_PATHS)]

    return pages.map((languages) => ({ url: languages[locale], alternates: { languages } }))
}

export const getTermsUrl = (locale: SeoLocale, site: Site) => {
    const isEnglishOnFeridinha = locale === "en" && site.id === "feridinha"
    return isEnglishOnFeridinha ? "/termos-de-servico-en.html" : TERMS_PATHS[locale]
}

const getSocialImage = (locale: SeoLocale, { name, socialImage }: Site) => ({
    url: socialImage.path,
    width: socialImage.width,
    height: socialImage.height,
    alt: locale === "pt-BR" ? `${name} — upload de arquivos grátis` : `${name} — free file upload`,
})

export const buildPageMetadata = (page: PublicSeoPage, locale: SeoLocale, site: Site): Metadata => {
    const config = getPageConfig(page, locale, site.name)
    const languages = getPageUrls(page)
    const canonical = languages[locale]

    return {
        title: config.title,
        description: config.description,
        alternates: {
            canonical,
            languages,
        },
        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
            },
        },
        openGraph: {
            type: "website",
            url: canonical,
            siteName: site.name,
            title: config.title,
            description: config.description,
            locale: locale === "pt-BR" ? "pt_BR" : "en_US",
            alternateLocale: locale === "pt-BR" ? ["en_US"] : ["pt_BR"],
            images: [getSocialImage(locale, site)],
        },
        twitter: {
            card: "summary_large_image",
            title: config.title,
            description: config.description,
            images: [site.socialImage.path],
        },
    }
}

export const buildRootMetadata = (locale: SeoLocale, site: Site): Metadata => {
    const { description } = getPageConfig("home", locale, site.name)

    return {
        metadataBase: new URL(site.url),
        title: site.name,
        description,
        applicationName: site.name,
        authors: [{ name: site.name, url: site.url }],
        creator: site.name,
        publisher: site.name,
        icons: {
            icon: "/favicon.png",
            apple: "/favicon.png",
        },
        manifest: site.manifest,
        robots: NO_INDEX_ROBOTS,
        openGraph: {
            type: "website",
            siteName: site.name,
            title: site.name,
            description,
            locale: locale === "pt-BR" ? "pt_BR" : "en_US",
            alternateLocale: locale === "pt-BR" ? ["en_US"] : ["pt_BR"],
            images: [getSocialImage(locale, site)],
        },
        twitter: {
            card: "summary_large_image",
            title: site.name,
            description,
            images: [site.socialImage.path],
        },
    }
}

export const buildSiteJsonLd = (site: Site) => ({
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebSite",
            "@id": absoluteUrl("/#website", site),
            name: site.name,
            url: absoluteUrl("/", site),
            inLanguage: [...site.locales],
            publisher: { "@id": absoluteUrl("/#organization", site) },
        },
        {
            "@type": "Organization",
            "@id": absoluteUrl("/#organization", site),
            name: site.name,
            url: absoluteUrl("/", site),
            logo: {
                "@type": "ImageObject",
                url: absoluteUrl("/favicon.png", site),
            },
        },
    ],
})

export const serializeJsonLd = (value: unknown) =>
    JSON.stringify(value).replace(/</g, "\\u003c")
