import { File, Paths } from "expo-file-system"
import { Asset, requestPermissionsAsync } from "expo-media-library"
import { messages } from "@/i18n"
import { ImportError, type ImportedFile } from "@/import/importPost"

export const downloadFile = async ({ url, name, size }: ImportedFile, onProgress: (progress: number) => void) => {
    const file = new File(Paths.cache, name)
    if (file.exists) return file.uri

    const partial = new File(Paths.cache, `${name}.part`)
    if (partial.exists) partial.delete()

    const task = File.createDownloadTask(url, partial, {
        onProgress: ({ bytesWritten, totalBytes }) => onProgress(bytesWritten / (totalBytes > 0 ? totalBytes : size)),
    })
    const downloaded = await task.downloadAsync()
    if (!downloaded) throw new Error("The download was paused")
    partial.rename(name)
    return file.uri
}

export const saveToGallery = async (uri: string) => {
    const { granted } = await requestPermissionsAsync(true)
    if (!granted) throw new ImportError(messages.noPermission)
    await Asset.create(uri).catch(() => {
        throw new ImportError(messages.saveError)
    })
}
