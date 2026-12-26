import { File, Paths } from "expo-file-system"
import { Asset, requestPermissionsAsync } from "expo-media-library"
import { shareAsync } from "expo-sharing"
import type { ImportedFile } from "@/import/importPost"

export class PermissionError extends Error {}

const download = async ({ url, name }: ImportedFile) => {
    const file = new File(Paths.cache, name)
    return file.exists ? file : File.downloadFileAsync(url, file)
}

export const saveToGallery = async (imported: ImportedFile) => {
    const { granted } = await requestPermissionsAsync(true)
    if (!granted) throw new PermissionError()
    const file = await download(imported)
    await Asset.create(file.uri)
}

export const shareFile = async (imported: ImportedFile) => {
    const file = await download(imported)
    await shareAsync(file.uri, { mimeType: imported.mimeType })
}
