import { Transfers } from "app-transfers"
import { messages } from "@/i18n"
import { ImportError } from "@/import/errors"

export const saveToGallery = async (uri: string, mimeType: string) => {
    const isAllowed = await Transfers.saveToGallery(uri, mimeType).catch((error) => {
        reportError(error)
        throw new ImportError(messages.saveError)
    })
    if (!isAllowed) throw new ImportError(messages.noPermission)
}
