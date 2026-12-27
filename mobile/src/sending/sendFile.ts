import { Transfers, type PickedFile } from "app-transfers"
import { API_URL, LIMIT_MB } from "@/config"
import { SessionOverError } from "@/history/requestHistory"
import { languageTag, messages } from "@/i18n"
import { ImportError, LoginNeededError, PermanentError, TOO_LARGE_CODE } from "@/import/errors"
import type { ImportedFile } from "@/import/types"

const EXTENSION_CODE = "extension_not_allowed"
const BYTES_PER_MB = 1024 * 1024

type SendResponse =
    | { success: true; message: string; filename: string; mimeType: string | false }
    | { success: false; error?: string; code?: string }

const parseBody = (body: string): SendResponse | null => {
    try {
        return JSON.parse(body)
    } catch {
        return null
    }
}

const createLimitError = (token?: string) => (token ? new PermanentError(messages.tooLarge) : new LoginNeededError())

export const sendFile = async (
    { uri, mimeType, size }: PickedFile,
    token: string | undefined,
    onProgress: (progress: number) => void,
): Promise<ImportedFile> => {
    const limit = token ? LIMIT_MB.account : LIMIT_MB.anonymous
    if (size > limit * BYTES_PER_MB) throw createLimitError(token)

    const request = { url: `${API_URL}/upload`, uri, mimeType, languageTag, token }
    const { status, body: text } = await Transfers.upload(request, onProgress).catch((error) => {
        reportError(error)
        throw new ImportError(messages.noConnection)
    })
    if (token && status === 401) throw new SessionOverError()

    const body = parseBody(text)
    if (!body?.success) {
        if (body?.code === TOO_LARGE_CODE) throw createLimitError(token)
        const message = body?.error ?? messages.error
        throw body?.code === EXTENSION_CODE ? new PermanentError(message) : new ImportError(message)
    }
    return { url: body.message, name: body.filename, mimeType: body.mimeType || mimeType, size }
}
