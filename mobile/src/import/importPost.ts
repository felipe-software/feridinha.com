import { resolvePostLink } from "@/import/postLink"
import { languageTag, messages } from "@/i18n"

const UPLOAD_URL = "https://api.feridinha.com/upload/link"

export type ImportedFile = {
    url: string
    name: string
    mimeType: string
    size: number
}

type UploadResponse =
    | { success: true; message: string; filename: string; mimeType: string; size: number }
    | { success: false; error?: string }

export class ImportError extends Error {}
export class UnsupportedLinkError extends ImportError {}

const requestUpload = (link: string) =>
    fetch(UPLOAD_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept-Language": languageTag },
        body: JSON.stringify({ link }),
    })

const connect = <T>(request: Promise<T>) =>
    request.catch(() => {
        throw new ImportError(messages.noConnection)
    })

export const importPost = async (sharedText: string): Promise<ImportedFile> => {
    const link = await connect(resolvePostLink(sharedText))
    if (!link) throw new UnsupportedLinkError(messages.unsupported)

    const response = await connect(requestUpload(link))
    const body: UploadResponse | null = await response.json().catch(() => null)
    if (!body?.success) throw new ImportError(body?.error ?? messages.error)

    return { url: body.message, name: body.filename, mimeType: body.mimeType, size: body.size }
}
