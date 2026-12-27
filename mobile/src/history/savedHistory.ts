import { File, Paths } from "expo-file-system"
import type { History } from "@/history/types"

const getFile = () => new File(Paths.document, "history.json")

export const readSavedHistory = (): History | undefined => {
    try {
        const file = getFile()
        return file.exists ? JSON.parse(file.textSync()) : undefined
    } catch {
        return undefined
    }
}

export const saveHistory = (history: History) => {
    try {
        getFile().write(JSON.stringify(history))
    } catch {
        return
    }
}

export const deleteSavedHistory = () => {
    try {
        const file = getFile()
        if (file.exists) file.delete()
    } catch {
        return
    }
}
