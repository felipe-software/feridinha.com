import { API_URL } from "@/utils/config"
import type { ImportRequest, ImportResult } from "@/utils/messages"

const requestImport = (link: string, token?: string) =>
    fetch(`${API_URL}/upload/link`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept-Language": browser.i18n.getUILanguage(),
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ link }),
    })

const importLink = async (link: string): Promise<ImportResult> => {
    const { token } = await browser.storage.local.get<{ token?: string }>("token")
    let response = await requestImport(link, token)

    if (response.status === 401 && token) {
        await browser.storage.local.remove("token")
        response = await requestImport(link)
    }

    const body = await response.json()
    return body.success ? { url: body.message } : { error: body.error ?? null }
}

export default defineBackground(() => {
    browser.runtime.onMessage.addListener((request: ImportRequest, _sender, sendResponse) => {
        importLink(request.link)
            .catch((): ImportResult => ({ error: null }))
            .then(sendResponse)
        return true
    })
})
