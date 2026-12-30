import { LOCALE_SITES, type Site } from "@/config/sites"
import type { AppLocale } from "@/i18n/config"

export const getLocaleSwitchHref = (pathname: string, search: string) =>
    `${pathname}${search}`

type LocaleHrefOptions = {
    site: Site
    locale: AppLocale
    pathname: string
}

export const getCanonicalLocaleHref = ({ site, locale, pathname }: LocaleHrefOptions) => {
    const targetSite = LOCALE_SITES[locale]
    return targetSite.id === site.id ? pathname : `${targetSite.url}${pathname}`
}

export const getVisitorLocaleHref = ({ site, locale, pathname }: LocaleHrefOptions) => {
    if (site.locales.includes(locale)) return pathname
    return `${LOCALE_SITES[locale].url}/${locale}${pathname}`
}
