import type { Site } from "@/utils/config"
import { fetchFile } from "@/utils/downloadFile"
import type { FileRequest, ImportRequest, ImportResult, OpenRequest } from "@/utils/messages"
import { getSession, getSiteByLanguage, removeToken, saveSession } from "@/utils/site"

const openOnboarding = async () => {
    const { site } = await getSession()
    await browser.tabs.create({ url: site.onboardingUrl })
}

const startOnboarding = async () => {
    await saveSession({ site: getSiteByLanguage(browser.i18n.getUILanguage()).id })
    await openOnboarding()
}

const requestImport = (link: string, site: Site, token?: string) =>
    fetch(`${site.apiUrl}/upload/link`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept-Language": browser.i18n.getUILanguage(),
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ link, client: "extension" }),
    })

const importLink = async (link: string, isPrivate: boolean): Promise<ImportResult> => {
    const session = await getSession()
    const token = isPrivate ? undefined : session.token
    const response = await requestImport(link, session.site, token)

    if (response.status === 401 && token) {
        await removeToken()
        await openOnboarding()
        return { error: browser.i18n.getMessage("sessionExpired", session.site.domain) }
    }

    const body = await response.json()
    return body.success ? { url: body.message } : { error: body.error ?? null }
}

export default defineBackground(() => {
    browser.runtime.onInstalled.addListener(({ reason }) => {
        if (reason === "install") startOnboarding()
    })
    browser.action.onClicked.addListener(() => openOnboarding())
    browser.runtime.onMessage.addListener((request: ImportRequest | OpenRequest | FileRequest, sender, sendResponse) => {
        if ("openUrl" in request) {
            browser.tabs.create({ url: request.openUrl, windowId: sender.tab?.windowId })
            return
        }
        if ("fileName" in request) {
            fetchFile(request)
                .catch(() => null)
                .then(sendResponse)
            return true
        }
        const isPrivate = import.meta.env.FIREFOX && !!sender.tab?.incognito
        importLink(request.link, isPrivate)
            .catch((): ImportResult => ({ error: null }))
            .then(sendResponse)
        return true
    })
})
