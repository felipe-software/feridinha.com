import { Device } from "app-device"
import { Transfers } from "app-transfers"
import { messages } from "@/i18n"

export const MAX_FILES = 20

export type FileSource = "media" | "files"

export const pickFiles = (source: FileSource, limit: number) => {
    const picking = source === "media" ? Transfers.pickMedia(limit) : Transfers.pickFiles(limit)
    return picking.catch(() => {
        Device.showToast(messages.actionError)
        return []
    })
}
