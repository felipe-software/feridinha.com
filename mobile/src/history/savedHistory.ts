import { Documents } from "app-device"
import type { History } from "@/history/types"

const FILE = "history.json"

export const getSavedVersion = () => Documents.getVersion(FILE)

export const readSavedHistory = (): History | undefined => {
    try {
        const text = Documents.read(FILE)
        return text ? JSON.parse(text) : undefined
    } catch (error) {
        reportError(error)
        return undefined
    }
}

export const saveHistory = (history: History) => Documents.write(FILE, JSON.stringify(history))

export const deleteSavedHistory = () => {
    Documents.remove(FILE)
}
