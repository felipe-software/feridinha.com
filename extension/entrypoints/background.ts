import { API_URL, ONBOARDING_URL } from "@/utils/config"
import { fetchFile } from "@/utils/downloadFile"
import type { FileRequest, ImportRequest, ImportResult, OpenRequest } from "@/utils/messages"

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
    browser.action.onClicked.addListener(() => void openOnboarding())
    browser.runtime.onMessage.addListener((request: ImportRequest | OpenRequest | FileRequest, sender, sendResponse) => {
        if ("openUrl" in request) {
            void browser.tabs.create({ url: request.openUrl, windowId: sender.tab?.windowId })
            return
        }
        if ("fileName" in request) {
            fetchFile(request.fileName)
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
