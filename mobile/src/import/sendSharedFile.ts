import { Transfers } from "app-transfers"
import { getToken } from "@/auth/session"
import { SessionOverError } from "@/history/requestHistory"
import { addUpload, endSession } from "@/history/store"
import type { SavedFile } from "@/import/types"
import { getPracticeFile, isPracticeFile } from "@/onboarding/practiceFile"
import { sendFile } from "@/sending/sendFile"

export const sendSharedFile = async (
    sharedUri: string,
    onProgress: (progress: number) => void,
): Promise<SavedFile> => {
    if (isPracticeFile(sharedUri)) return getPracticeFile(sharedUri)

    const picked = await Transfers.readFile(sharedUri)
    const { uri, name } = picked
    try {
        const token = getToken()
        const { url, ...file } = await sendFile(picked, token, onProgress)
        if (token) addUpload(file)
        return { url, uri, name, mimeType: file.mimeType }
    } catch (error) {
        if (!(error instanceof SessionOverError)) throw error
        endSession()
        const { url, mimeType } = await sendFile(picked, undefined, onProgress)
        return { url, uri, name, mimeType }
    }
}
