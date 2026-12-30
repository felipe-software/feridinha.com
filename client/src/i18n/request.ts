import { getRequestConfig } from "next-intl/server"
import { hasLocale } from "next-intl"
import { mergeMessages } from "@/i18n/mergeMessages"
import { routing } from "@/i18n/routing"
import { getRequestSite } from "@/lib/requestSite"

export default getRequestConfig(async ({ requestLocale }) => {
    const requestedLocale = await requestLocale
    const locale = hasLocale(routing.locales, requestedLocale) ? requestedLocale : routing.defaultLocale

    const messages = (await import(`../../messages/${locale}.json`)).default
    const site = await getRequestSite()
    if (site.id !== "thelittlef") return { locale, messages }

    const siteMessages = (await import("../../messages/en.thelittlef.json")).default
    return { locale, messages: mergeMessages(messages, siteMessages) }
})
