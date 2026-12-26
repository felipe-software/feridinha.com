import { API_URL, ONBOARDING_URL } from "@/utils/config"
import type { ImportRequest, ImportResult } from "@/utils/messages"

const openOnboarding = () => browser.tabs.create({ url: ONBOARDING_URL })

const requestImport = (link: string, token?: string) =>
    fetch(`${API_URL}/upload/link`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept-Language": browser.i18n.getUILanguage(),
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ link, client: "extension" }),
    })

const getToken = async () => (await browser.storage.local.get<{ token?: string }>("token")).token

const importLink = async (link: string, isPrivate: boolean): Promise<ImportResult> => {
    const token = isPrivate ? undefined : await getToken()
    const response = await requestImport(link, token)

    if (response.status === 401 && token) {
        await browser.storage.local.remove("token")
        await openOnboarding()
        return { error: browser.i18n.getMessage("sessionExpired") }
    }

    const body = await response.json()
    return body.success ? { url: body.message } : { error: body.error ?? null }
}

export default defineBackground(() => {
    browser.runtime.onInstalled.addListener(({ reason }) => {
        if (reason === "install") void openOnboarding()
    })
    browser.runtime.onMessage.addListener((request: ImportRequest, sender, sendResponse) => {
        const isPrivate = import.meta.env.FIREFOX && !!sender.tab?.incognito
        importLink(request.link, isPrivate)
            .catch((): ImportResult => ({ error: null }))
            .then(sendResponse)
        return true
    })
})
