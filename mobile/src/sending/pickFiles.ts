import { Device } from "app-device"
import { Transfers } from "app-transfers"
import { messages } from "@/i18n"

export const MAX_FILES = 20

export const pickFiles = (limit: number) =>
    Transfers.pickMedia(limit).catch((error) => {
        reportError(error)
        Device.showToast(messages.actionError)
        return []
    })
