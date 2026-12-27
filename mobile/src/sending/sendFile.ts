import { File, UploadType } from "expo-file-system"
import { getRequestHeaders } from "@/auth/requestHeaders"
import { API_URL, LIMIT_MB } from "@/config"
import { SessionOverError } from "@/history/requestHistory"
import { messages } from "@/i18n"
import {
    ImportError,
    LoginNeededError,
    PermanentError,
    TOO_LARGE_CODE,
    type ImportedFile,
} from "@/import/importPost"
import type { PickedFile } from "@/sending/pickFiles"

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

const failTooLarge = (token: string | null) => {
    throw token ? new PermanentError(messages.tooLarge) : new LoginNeededError()
}

export const sendFile = async (
    { uri, mimeType, size }: PickedFile,
    token: string | null,
    onProgress: (progress: number) => void,
): Promise<ImportedFile> => {
    const limit = token ? LIMIT_MB.account : LIMIT_MB.anonymous
    if (size > limit * BYTES_PER_MB) failTooLarge(token)

    const task = new File(uri).createUploadTask(`${API_URL}/upload`, {
        uploadType: UploadType.MULTIPART,
        fieldName: "file",
        mimeType,
        headers: getRequestHeaders(token),
        onProgress: ({ bytesSent, totalBytes }) => onProgress(bytesSent / Math.max(totalBytes, 1)),
    })
    const { status, body: text } = await task.uploadAsync().catch(() => {
        throw new ImportError(messages.noConnection)
    })
    if (token && status === 401) throw new SessionOverError()

    const body = parseBody(text)
    if (!body?.success) {
        if (body?.code === TOO_LARGE_CODE) failTooLarge(token)
        const message = body?.error ?? messages.error
        throw body?.code === EXTENSION_CODE ? new PermanentError(message) : new ImportError(message)
    }
    return { url: body.message, name: body.filename, mimeType: body.mimeType || mimeType, size }
}
