import { SITES } from "@/utils/config"
import { getSession } from "@/utils/site"

let siteName = SITES.feridinha.name

export const loadSiteName = async () => {
    const { site } = await getSession()
    siteName = site.name
}

export const getSiteMessage = (key: Parameters<typeof browser.i18n.getMessage>[0]) =>
    browser.i18n.getMessage(key, siteName)
