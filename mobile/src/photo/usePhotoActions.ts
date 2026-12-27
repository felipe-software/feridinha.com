import { setStringAsync } from "expo-clipboard"
import { shareAsync } from "expo-sharing"
import { useEffect, useState } from "react"
import { ToastAndroid } from "react-native"
import { getUploadUrl } from "@/history/localFiles"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"
import shareSheet from "@/native/shareSheet"
import { getUploadFile } from "@/photo/uploadFile"

const COPIED_DURATION = 1500

export type PhotoAction = "file" | "link" | "share"

export const usePhotoActions = (upload: Upload) => {
    const [running, setRunning] = useState<PhotoAction>()
    const [copied, setCopied] = useState<PhotoAction>()

    useEffect(() => {
        if (!copied) return
        const timeout = setTimeout(setCopied, COPIED_DURATION)
        return () => clearTimeout(timeout)
    }, [copied])

    const run = async (action: PhotoAction, act: () => unknown) => {
        if (running) return
        setRunning(action)
        try {
            await act()
            if (action !== "share") setCopied(action)
        } catch {
            ToastAndroid.show(messages.actionError, ToastAndroid.SHORT)
        } finally {
            setRunning(undefined)
        }
    }

    return {
        running,
        copied,
        copyFile: () => run("file", async () => shareSheet.copyFile(await getUploadFile(upload))),
        copyLink: () => run("link", () => setStringAsync(getUploadUrl(upload.name))),
        share: () => run("share", async () => shareAsync(await getUploadFile(upload), { mimeType: upload.mimeType })),
    }
}
