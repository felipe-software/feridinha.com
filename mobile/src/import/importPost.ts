import { readJson } from "@/api/readJson"
import { getToken } from "@/auth/session"
import { API_URL } from "@/config"
import { addUpload, endSession } from "@/history/store"
import { languageTag, messages } from "@/i18n"
import { ImportError, LoginNeededError, PermanentError, TOO_LARGE_CODE } from "@/import/errors"
import { getNetwork, resolvePostLink } from "@/import/postLink"
import type { ImportedFile } from "@/import/types"
import { isPracticeText, PRACTICE_FILE } from "@/onboarding/practiceFile"

type UploadResponse =
    | { success: true; message: string; filename: string; mimeType: string; size: number }
    | { success: false; error?: string; code?: string }

const requestUpload = (link: string, token?: string) =>
    fetch(`${API_URL}/upload/link`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept-Language": languageTag,
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ link }),
    })

const connect = <T>(request: Promise<T>) =>
    request.catch(() => {
        throw new ImportError(messages.noConnection)
    })

const upload = async (link: string) => {
    const token = getToken()
    const response = await connect(requestUpload(link, token))
    const isSessionOver = token && response.status === 401
    if (!isSessionOver) return { response, isLoggedIn: !!token }

    endSession()
    return { response: await connect(requestUpload(link)), isLoggedIn: false }
}

export const importPost = async (sharedText: string): Promise<ImportedFile> => {
    if (isPracticeText(sharedText)) return PRACTICE_FILE

    const link = await connect(resolvePostLink(sharedText))
    if (!link) throw new PermanentError(messages.unsupported)

    const { response, isLoggedIn } = await upload(link)
    const body = await readJson<UploadResponse>(response).catch(() => null)
    if (!body?.success) {
        const message = body?.error ?? messages.error
        const isTooLarge = body?.code === TOO_LARGE_CODE
        if (isTooLarge && !isLoggedIn) throw new LoginNeededError(link)
        throw isTooLarge ? new PermanentError(message) : new ImportError(message)
    }

    const file = { url: body.message, name: body.filename, mimeType: body.mimeType, size: body.size }
    if (isLoggedIn) addUpload({ ...file, origin: getNetwork(link) })
    return file
}
