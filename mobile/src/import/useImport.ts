import { useCallback, useRef } from "react"
import { readClipboard } from "@/import/clipboardLink"
import { downloadFile, saveToGallery } from "@/import/deviceFile"
import { importPost, type ImportedFile } from "@/import/importPost"
import { useSavedFile, type LoadFile } from "@/import/useSavedFile"

export const useImport = (sharedText?: string) => {
    const imported = useRef<ImportedFile>(undefined)

    const load = useCallback<LoadFile>(
        async (onProgress) => {
            imported.current ??= await importPost(sharedText ?? (await readClipboard()))
            const { url, mimeType } = imported.current
            const uri = await downloadFile(imported.current, onProgress)
            await saveToGallery(uri)
            return { url, uri, mimeType }
        },
        [sharedText],
    )

    return useSavedFile(load)
}
