import { useState } from "react"
import { ToastAndroid } from "react-native"
import { deleteUpload } from "@/history/deleteUpload"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"

export const useDeletablePhotos = (firstUploads: Upload[], onEmpty: () => Promise<void>) => {
    const [uploads, setUploads] = useState(firstUploads)
    const [isDeleting, setIsDeleting] = useState(false)

    const remove = async (upload: Upload) => {
        setIsDeleting(true)
        try {
            await deleteUpload(upload)
            if (uploads.length === 1) return await onEmpty()
            setUploads((others) => others.filter(({ name }) => name !== upload.name))
        } catch {
            ToastAndroid.show(messages.deleteError, ToastAndroid.SHORT)
        } finally {
            setIsDeleting(false)
        }
    }

    return { uploads, isDeleting, remove }
}
