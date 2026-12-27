import { Transfers } from "app-transfers"
import { useCallback, useRef } from "react"
import { importPost } from "@/import/importPost"
import { readClipboard } from "@/import/readClipboard"
import { saveToGallery } from "@/import/saveToGallery"
import type { ImportedFile, LoadFile } from "@/import/types"
import { useSavedFile } from "@/import/useSavedFile"

export const useImport = (sharedText?: string) => {
    const imported = useRef<ImportedFile>(undefined)

    const load = useCallback<LoadFile>(
        async (onProgress) => {
            imported.current ??= await importPost(sharedText ?? (await readClipboard()))
            const { url, name, size, mimeType } = imported.current
            const uri = await Transfers.download(url, name, size, onProgress)
            await saveToGallery(uri, mimeType)
            return { url, uri, name, mimeType }
        },
        [sharedText],
    )

    return useSavedFile(load)
}
