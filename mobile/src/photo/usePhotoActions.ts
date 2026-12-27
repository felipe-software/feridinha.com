import { Analytics } from "app-analytics"
import { Device } from "app-device"
import { Transfers } from "app-transfers"
import { useEffect, useState } from "react"
import type { Upload } from "@/history/types"
import { getUploadUrl } from "@/history/uploadUrl"
import { messages } from "@/i18n"
import { getUploadFile } from "@/photo/getUploadFile"

const COPIED_DURATION = 1500

export type PhotoAction = "file" | "link" | "share"

export const usePhotoActions = (upload: Upload) => {
    const [running, setRunning] = useState<PhotoAction>()
    const [copied, setCopied] = useState<PhotoAction>()

    useEffect(() => {
        if (!copied) return
        const timeout = setTimeout(() => setCopied(undefined), COPIED_DURATION)
        return () => clearTimeout(timeout)
    }, [copied])

    const run = async (action: PhotoAction, act: () => unknown) => {
        if (running) return
        setRunning(action)
        try {
            await act()
            Analytics.capture("file_action", { action, source: "photo" })
            if (action !== "share") setCopied(action)
        } catch (error) {
            reportError(error)
            Device.showToast(messages.actionError)
        } finally {
            setRunning(undefined)
        }
    }

    return {
        running,
        copied,
        copyFile: () => run("file", async () => Transfers.copyFile(await getUploadFile(upload), upload.mimeType)),
        copyLink: () => run("link", () => Device.copyText(getUploadUrl(upload.name))),
        share: () => run("share", async () => Transfers.shareFile(await getUploadFile(upload), upload.mimeType)),
    }
}
