import { describe, expect, test } from "bun:test"
import { NextRequest } from "next/server"
import { proxy } from "@/proxy"
import { SITES } from "@/config/sites"
import {
    DEFAULT_LOCALE,
    getBrowserLocale,
    getRequestLocale,
    isSupportedLocale,
    LOCALE_COOKIE,
    SUPPORTED_LOCALES,
    type AppLocale,
} from "@/i18n/config"
import { routing } from "@/i18n/routing"
import { getSitemapEntries } from "@/lib/seo"

type LocaleInput = {
    localeCookie?: string | null
    countryCode?: string | null
    acceptLanguage?: string | null
    pathname?: string
}

type LocaleCase = LocaleInput & {
    name: string
    expected: AppLocale
}

const detect = (input: LocaleInput) => getRequestLocale(input)

const requestWithLocaleHeaders = ({
    localeCookie,
    countryCode,
    acceptLanguage,
    pathname = "/",
}: LocaleInput) => {
    const headers = new Headers()

    if (localeCookie !== undefined && localeCookie !== null) {
        headers.set("cookie", `${LOCALE_COOKIE}=${localeCookie}`)
    }
    if (countryCode !== undefined && countryCode !== null) {
        headers.set("cf-ipcountry", countryCode)
    }
    if (acceptLanguage !== undefined && acceptLanguage !== null) {
        headers.set("accept-language", acceptLanguage)
    }

    return new NextRequest(new URL(pathname, "https://feridinha.com"), { headers })
}

describe("automatic locale detection", () => {
    test("locale constants and cookie validation are intentionally strict", () => {
        expect(SUPPORTED_LOCALES).toEqual(["pt-BR", "en"])
        expect(DEFAULT_LOCALE).toBe("pt-BR")

        for (const locale of SUPPORTED_LOCALES) {
            expect(isSupportedLocale(locale), locale).toBe(true)
        }

        for (const locale of [
            undefined,
            null,
            "",
            "pt",
            "pt-br",
            "PT-BR",
            "en-US",
            "EN",
            " en",
            "en ",
            "invalid",
        ]) {
            expect(isSupportedLocale(locale), String(locale)).toBe(false)
        }
    })

    test("browser detection covers defaults, Portuguese variants and other languages", () => {
        const cases: Array<{
            name: string
            value?: string | null
            expected: AppLocale
        }> = [
            { name: "missing header", value: undefined, expected: "pt-BR" },
            { name: "null header", value: null, expected: "pt-BR" },
            { name: "empty header", value: "", expected: "pt-BR" },
            { name: "Portuguese only", value: "pt", expected: "pt-BR" },
            { name: "Brazilian Portuguese", value: "pt-BR", expected: "pt-BR" },
            { name: "Portugal Portuguese", value: "pt-PT", expected: "pt-BR" },
            { name: "uppercase Portuguese", value: "PT-BR", expected: "pt-BR" },
            {
                name: "Portuguese first in a language list",
                value: "pt-BR,pt;q=0.9,en;q=0.8",
                expected: "pt-BR",
            },
            { name: "English", value: "en-US,en;q=0.9", expected: "en" },
            { name: "French", value: "fr-FR,fr;q=0.9", expected: "en" },
            { name: "Spanish", value: "es-ES,es;q=0.9", expected: "en" },
            { name: "German", value: "de-DE,de;q=0.9", expected: "en" },
            { name: "Japanese", value: "ja-JP,ja;q=0.9", expected: "en" },
            {
                name: "Portuguese is present but is not the primary language",
                value: "fr-FR,pt-BR;q=0.9",
                expected: "en",
            },
            { name: "wildcard language", value: "*", expected: "en" },
        ]

        for (const { name, value, expected } of cases) {
            expect(getBrowserLocale(value), name).toBe(expected)
        }
    })

    test("decision table covers every precedence branch", () => {
        const cases: LocaleCase[] = [
            {
                name: "Portuguese cookie wins outside Brazil with an English browser",
                localeCookie: "pt-BR",
                countryCode: "US",
                acceptLanguage: "en-US",
                expected: "pt-BR",
            },
            {
                name: "English cookie wins in Brazil with a Portuguese browser",
                localeCookie: "en",
                countryCode: "BR",
                acceptLanguage: "pt-BR",
                expected: "en",
            },
            {
                name: "English cookie wins even when every automatic signal says Portuguese",
                localeCookie: "en",
                countryCode: "BR",
                acceptLanguage: "pt-BR,pt;q=0.9",
                expected: "en",
            },
            {
                name: "Brazil wins when the cookie is missing",
                countryCode: "BR",
                acceptLanguage: "fr-FR",
                expected: "pt-BR",
            },
            {
                name: "Brazil wins when the cookie is invalid",
                localeCookie: "invalid",
                countryCode: "BR",
                acceptLanguage: "en-US",
                expected: "pt-BR",
            },
            {
                name: "Portuguese browser is used outside Brazil",
                countryCode: "US",
                acceptLanguage: "pt-BR",
                expected: "pt-BR",
            },
            {
                name: "non-Portuguese browser is used outside Brazil",
                countryCode: "FR",
                acceptLanguage: "fr-FR",
                expected: "en",
            },
            {
                name: "Cloudflare unknown country delegates to a Portuguese browser",
                countryCode: "XX",
                acceptLanguage: "pt-PT",
                expected: "pt-BR",
            },
            {
                name: "Cloudflare unknown country delegates to a non-Portuguese browser",
                countryCode: "XX",
                acceptLanguage: "de-DE",
                expected: "en",
            },
            {
                name: "missing country delegates to the browser",
                countryCode: undefined,
                acceptLanguage: "en-US",
                expected: "en",
            },
            {
                name: "null country delegates to the browser",
                countryCode: null,
                acceptLanguage: "pt-BR",
                expected: "pt-BR",
            },
            {
                name: "malformed country delegates to the browser",
                countryCode: "unknown",
                acceptLanguage: "en-US",
                expected: "en",
            },
            {
                name: "missing browser language reaches the Portuguese default",
                countryCode: "US",
                acceptLanguage: undefined,
                expected: "pt-BR",
            },
            {
                name: "all signals missing reaches the Portuguese default",
                expected: "pt-BR",
            },
        ]

        for (const { name, expected, ...input } of cases) {
            expect(detect(input), name).toBe(expected)
        }
    })

    test("a supported cookie redundantly overrides every conflicting automatic signal", () => {
        const conflictingSignals: LocaleInput[] = [
            { countryCode: "BR", acceptLanguage: "pt-BR" },
            { countryCode: "BR", acceptLanguage: "en-US" },
            { countryCode: "US", acceptLanguage: "pt-BR" },
            { countryCode: "US", acceptLanguage: "en-US" },
            { countryCode: "XX", acceptLanguage: "fr-FR" },
            { countryCode: undefined, acceptLanguage: undefined },
        ]

        for (const localeCookie of SUPPORTED_LOCALES) {
            for (const signals of conflictingSignals) {
                expect(
                    detect({ localeCookie, ...signals }),
                    `${localeCookie}:${String(signals.countryCode)}:${String(signals.acceptLanguage)}`,
                ).toBe(localeCookie)
            }
        }
    })

    test("Brazilian country normalization always forces Portuguese without a valid cookie", () => {
        const brazilianCountryValues = ["BR", "br", "Br", "bR", " BR ", "\tbr\n"]
        const absentOrInvalidCookies = [undefined, null, "", "invalid", "PT-BR", "EN"]
        const nonPortugueseBrowsers = ["en-US", "fr-FR", "es-ES"]

        for (const countryCode of brazilianCountryValues) {
            for (const localeCookie of absentOrInvalidCookies) {
                for (const acceptLanguage of nonPortugueseBrowsers) {
                    expect(
                        detect({ localeCookie, countryCode, acceptLanguage }),
                        `${String(localeCookie)}:${JSON.stringify(countryCode)}:${acceptLanguage}`,
                    ).toBe("pt-BR")
                }
            }
        }
    })

    test("representative non-Brazilian countries and special values always delegate to the browser", () => {
        const nonBrazilianCountries = ["US", "FR", "PT", "JP", "AR", "XX", "", null, undefined]
        const browserCases = [
            { acceptLanguage: "pt-BR", expected: "pt-BR" as const },
            { acceptLanguage: "pt-PT", expected: "pt-BR" as const },
            { acceptLanguage: "en-US", expected: "en" as const },
            { acceptLanguage: "fr-FR", expected: "en" as const },
            { acceptLanguage: null, expected: "pt-BR" as const },
            { acceptLanguage: undefined, expected: "pt-BR" as const },
        ]

        for (const countryCode of nonBrazilianCountries) {
            for (const { acceptLanguage, expected } of browserCases) {
                expect(
                    detect({ countryCode, acceptLanguage }),
                    `${String(countryCode)}:${String(acceptLanguage)}`,
                ).toBe(expected)
            }
        }
    })

    test("invalid cookie spellings fall through instead of being normalized", () => {
        const invalidCookies = ["pt", "pt-br", "PT-BR", "en-US", "EN", " en", "en ", "invalid"]

        for (const localeCookie of invalidCookies) {
            expect(
                detect({ localeCookie, countryCode: "US", acceptLanguage: "en-US" }),
                localeCookie,
            ).toBe("en")
            expect(
                detect({ localeCookie, countryCode: "BR", acceptLanguage: "en-US" }),
                localeCookie,
            ).toBe("pt-BR")
        }
    })
})

describe("locale proxy persistence", () => {
    test("proxy writes the same result as the locale detector for every automatic branch", () => {
        const cases: LocaleCase[] = [
            {
                name: "Brazil with a French browser",
                countryCode: "BR",
                acceptLanguage: "fr-FR",
                expected: "pt-BR",
            },
            {
                name: "United States with a Portuguese browser",
                countryCode: "US",
                acceptLanguage: "pt-BR",
                expected: "pt-BR",
            },
            {
                name: "France with a French browser",
                countryCode: "FR",
                acceptLanguage: "fr-FR",
                expected: "en",
            },
            {
                name: "unknown country with an English browser",
                countryCode: "XX",
                acceptLanguage: "en-US",
                expected: "en",
            },
            {
                name: "missing country with a Portuguese browser",
                acceptLanguage: "pt-PT",
                expected: "pt-BR",
            },
            {
                name: "missing headers use the default",
                expected: "pt-BR",
            },
            {
                name: "invalid cookie is replaced using automatic detection",
                localeCookie: "invalid",
                countryCode: "US",
                acceptLanguage: "en-US",
                expected: "en",
            },
        ]

        for (const { name, expected, ...input } of cases) {
            const response = proxy(requestWithLocaleHeaders(input))
            expect(response.cookies.get(LOCALE_COOKIE)?.value, name).toBe(expected)
        }
    })

    test("proxy never overwrites either supported cookie", () => {
        const conflictingSignals = [
            { countryCode: "BR", acceptLanguage: "pt-BR" },
            { countryCode: "US", acceptLanguage: "en-US" },
            { countryCode: "XX", acceptLanguage: "fr-FR" },
        ]

        for (const localeCookie of SUPPORTED_LOCALES) {
            for (const signals of conflictingSignals) {
                const response = proxy(requestWithLocaleHeaders({ localeCookie, ...signals }))
                expect(response.cookies.get(LOCALE_COOKIE)).toBeUndefined()
            }
        }
    })

    test("automatic locale cookie has the expected persistence and security attributes", () => {
        const response = proxy(
            requestWithLocaleHeaders({ countryCode: "US", acceptLanguage: "en-US" }),
        )
        const setCookie = response.headers.get("set-cookie")

        expect(setCookie).toContain(`${LOCALE_COOKIE}=en`)
        expect(setCookie).toContain("Path=/")
        expect(setCookie).toContain("Max-Age=31536000")
        expect(setCookie?.toLowerCase()).toContain("samesite=lax")
    })
})

describe("locale URL routing", () => {
    test("uses an as-needed prefix with Portuguese as the default locale", () => {
        expect(routing.localePrefix).toBe("as-needed")
        expect(routing.defaultLocale).toBe("pt-BR")
    })

    test("redirects an English preference from an unprefixed URL to /en", () => {
        const response = proxy(
            requestWithLocaleHeaders({
                pathname: "/faq",
                localeCookie: "en",
            }),
        )

        expect(response.status).toBe(307)
        expect(response.headers.get("location")).toBe("https://feridinha.com/en/faq")
    })

    test("keeps Portuguese public URLs unprefixed", () => {
        const response = proxy(
            requestWithLocaleHeaders({
                pathname: "/faq",
                localeCookie: "pt-BR",
            }),
        )

        expect(response.status).toBe(200)
        expect(response.headers.get("x-middleware-rewrite")).toBe("https://feridinha.com/pt-BR/faq")
    })

    test("redirects a redundant Portuguese prefix to the canonical URL", () => {
        const response = proxy(
            requestWithLocaleHeaders({
                pathname: "/pt-BR/faq",
                localeCookie: "pt-BR",
            }),
        )

        expect(response.status).toBe(307)
        expect(response.headers.get("location")).toBe("https://feridinha.com/faq")
    })

    test("serves English URLs without duplicate HTTP hreflang headers and updates the preference", () => {
        const response = proxy(
            requestWithLocaleHeaders({
                pathname: "/en/faq",
                localeCookie: "pt-BR",
            }),
        )

        expect(response.status).toBe(200)
        expect(response.cookies.get(LOCALE_COOKIE)?.value).toBe("en")
        expect(response.headers.get("link")).toBeNull()
    })

    test("each domain publishes its own URLs with cross-domain alternates", () => {
        const languages = {
            "pt-BR": "https://feridinha.com/faq",
            pt: "https://feridinha.com/faq",
            en: "https://thelittlef.com/faq",
            "x-default": "https://thelittlef.com/faq",
        }

        expect(getSitemapEntries(SITES.feridinha)).toContainEqual({
            url: "https://feridinha.com/faq",
            alternates: { languages },
        })
        expect(getSitemapEntries(SITES.thelittlef)).toContainEqual({
            url: "https://thelittlef.com/faq",
            alternates: { languages },
        })
    })
})

describe("thelittlef.com routing", () => {
    const requestTheLittleF = (pathname: string) =>
        proxy(
            new NextRequest(new URL(pathname, "https://thelittlef.com"), {
                headers: { "cf-ipcountry": "US", "accept-language": "en-US" },
            }),
        )

    test("always serves English without a prefix", () => {
        for (const [pathname, target] of [["/", "/en"], ["/faq", "/en/faq"]]) {
            const response = requestTheLittleF(pathname)
            expect(response.status).toBe(200)
            expect(response.headers.get("x-middleware-rewrite")).toBe(`https://thelittlef.com${target}`)
        }
    })

    test("drops a redundant English prefix", () => {
        expect(requestTheLittleF("/en/faq").headers.get("location")).toBe("https://thelittlef.com/faq")
    })
})

describe("site chosen by country and language", () => {
    type Visit = {
        url: string
        country?: string
        language?: string
        cookie?: string
        method?: string
    }

    const visit = ({ url, country, language, cookie, method = "GET" }: Visit) => {
        const headers = new Headers()
        if (country) headers.set("cf-ipcountry", country)
        if (language) headers.set("accept-language", language)
        if (cookie) headers.set("cookie", cookie)
        const location = proxy(new NextRequest(url, { headers, method })).headers.get("location")
        const isOtherSite = location && new URL(location).host !== new URL(url).host
        return isOtherSite ? location : null
    }

    const feridinha = "https://feridinha.com"
    const thelittlef = "https://thelittlef.com"
    const english = `${LOCALE_COOKIE}=en`

    test("follows the language and country table", () => {
        const cases: Array<[string, Visit, string | null]> = [
            ["Portuguese in Brazil", { url: `${feridinha}/faq`, country: "BR", language: "pt-BR" }, null],
            ["Portuguese abroad", { url: `${feridinha}/faq`, country: "PT", language: "pt-PT" }, null],
            ["English in Brazil", { url: `${feridinha}/en/faq`, country: "BR", language: "en-US" }, null],
            ["English abroad", { url: `${feridinha}/faq?a=1`, country: "US", language: "en-US" }, null],
            ["English URL abroad", { url: `${feridinha}/en/faq`, country: "US" }, null],
            ["Brazil on The Little F", { url: `${thelittlef}/faq`, country: "BR", language: "en-US" }, `${feridinha}/faq?lang=pt-BR`],
            ["Portuguese on The Little F", { url: `${thelittlef}/`, country: "PT", language: "pt-PT" }, `${feridinha}/?lang=pt-BR`],
            ["English abroad on The Little F", { url: `${thelittlef}/`, country: "US", language: "en-US" }, null],
        ]
        for (const [name, input, expected] of cases) expect(visit(input), name).toBe(expected)
    })

    test("crawlers without a language stay on the site they asked for", () => {
        for (const url of [`${feridinha}/`, `${feridinha}/faq`, `${thelittlef}/`, `${thelittlef}/faq`]) {
            expect(visit({ url, country: "US" }), url).toBeNull()
        }
    })

    test("feridinha.com never sends visitors to The Little F", () => {
        for (const country of ["BR", "US", "PT", "XX"]) {
            for (const language of ["en-US", "pt-BR", "fr-FR"]) {
                for (const path of ["/", "/en", "/en/faq", "/faq?a=1"]) {
                    const input = { url: `${feridinha}${path}`, country, language, cookie: english }
                    expect(visit(input), `${country}:${language}:${path}`).toBeNull()
                }
            }
        }
    })

    test("only the English link keeps a Portuguese browser on The Little F", () => {
        const portugal = { country: "PT", language: "pt-PT" }
        expect(visit({ url: `${thelittlef}/?lang=en`, ...portugal })).toBeNull()
        expect(visit({ url: `${thelittlef}/faq`, cookie: english, ...portugal })).toBe(`${feridinha}/faq?lang=pt-BR`)
    })

    test("visitors sent to feridinha.com get Portuguese even with English saved", () => {
        const response = proxy(new NextRequest(`${feridinha}/faq?lang=pt-BR&a=1`, { headers: { cookie: english } }))
        expect(response.headers.get("location")).toBe(`${feridinha}/faq?a=1`)
        expect(response.cookies.get(LOCALE_COOKIE)?.value).toBe("pt-BR")
    })

    test("never moves sessions, the app account page or unknown countries", () => {
        const brazil = { country: "BR", language: "pt-BR" }
        expect(visit({ url: `${thelittlef}/dashboard`, cookie: "fd_session=x", ...brazil })).toBeNull()
        expect(visit({ url: `${thelittlef}/`, cookie: "Token=x", ...brazil })).toBeNull()
        expect(visit({ url: `${thelittlef}/en/delete-account`, ...brazil })).toBeNull()
        expect(visit({ url: `${thelittlef}/`, method: "POST", ...brazil })).toBeNull()
        expect(visit({ url: `${thelittlef}/`, country: "XX", language: "pt-BR" })).toBeNull()
        expect(visit({ url: `${thelittlef}/`, language: "pt-BR" })).toBeNull()
    })

    test("the extension page follows the visitor's country unless they signed in or asked for English", () => {
        const url = `${thelittlef}/extension/installed`
        const brazil = { country: "BR", language: "en-US" }
        expect(visit({ url, ...brazil })).toBe(`${feridinha}/extension/installed?lang=pt-BR`)
        expect(visit({ url, country: "US", language: "en-US" })).toBeNull()
        expect(visit({ url, cookie: "fd_session=x", ...brazil })).toBeNull()
        expect(visit({ url, cookie: english, ...brazil })).toBe(`${feridinha}/extension/installed?lang=pt-BR`)
        expect(visit({ url, cookie: english, country: "US", language: "en-US" })).toBeNull()
        expect(visit({ url: `${url}?lang=en`, ...brazil })).toBeNull()
    })

    test("the old extension link opens the extension page of the same site", () => {
        const cases = [
            [`${feridinha}/?extension`, `${feridinha}/extension/installed`],
            [`${feridinha}/en?extension`, `${feridinha}/en/extension/installed`],
            [`${feridinha}/en/?extension`, `${feridinha}/en/extension/installed`],
            [`${thelittlef}/?extension&lang=en`, `${thelittlef}/extension/installed?lang=en`],
        ]
        for (const [url, expected] of cases) {
            const request = new NextRequest(url, { headers: { "cf-ipcountry": "BR", "accept-language": "pt-BR" } })
            expect(proxy(request).headers.get("location"), url).toBe(expected)
        }
    })

    test("never redirects to a third domain", () => {
        const location = visit({ url: `${thelittlef}/en//evil.com`, country: "BR", language: "pt-BR" })
        expect(new URL(location!).host).toBe("feridinha.com")
    })
})
