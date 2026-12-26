import { FILES_URL } from "@/utils/config"
import type { FileRequest } from "@/utils/messages"

const REVOKE_DELAY = 60_000

export const fetchFile = async (fileName: string) => {
    const response = await fetch(`${FILES_URL}/${fileName}`)
    return response.ok ? response.blob() : null
}

const getFile = (fileName: string): Promise<Blob | null> => {
    const request: FileRequest = { fileName }
    return import.meta.env.FIREFOX ? browser.runtime.sendMessage(request) : fetchFile(fileName)
}

export const downloadFile = async (url: string) => {
    const fileName = new URL(url).pathname.split("/").at(-1)!
    const file = await getFile(fileName)
    if (!file) throw new Error()

    const anchor = document.createElement("a")
    anchor.href = URL.createObjectURL(file)
    anchor.download = fileName
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(anchor.href), REVOKE_DELAY)
}
