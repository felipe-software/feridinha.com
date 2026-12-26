import { useCallback, useEffect, useRef, useState } from "react"
import { messages } from "@/i18n"
import { readClipboard } from "@/import/clipboardLink"
import { downloadFile, saveToGallery } from "@/import/deviceFile"
import { ImportError, importPost, LoginNeededError, PermanentError, type ImportedFile } from "@/import/importPost"

export type SavedFile = { url: string; uri: string; mimeType: string }

export type ImportState =
    | { status: "loading"; progress: number }
    | { status: "done"; file: SavedFile }
    | { status: "limit"; link: string }
    | { status: "error"; message: string; canRetry: boolean }

const toFailure = (error: unknown): ImportState => {
    if (error instanceof LoginNeededError) return { status: "limit", link: error.link }
    const message = error instanceof ImportError ? error.message : messages.downloadError
    return { status: "error", message, canRetry: !(error instanceof PermanentError) }
}

export const useImport = (sharedText?: string) => {
    const [state, setState] = useState<ImportState>({ status: "loading", progress: 0 })
    const currentRun = useRef(0)
    const imported = useRef<ImportedFile>(undefined)

    const start = useCallback(async () => {
        const run = ++currentRun.current
        const update = (next: ImportState) => run === currentRun.current && setState(next)
        update({ status: "loading", progress: 0 })
        try {
            imported.current ??= await importPost(sharedText ?? (await readClipboard()))
            const { url, mimeType } = imported.current
            const uri = await downloadFile(imported.current, (progress) => update({ status: "loading", progress }))
            await saveToGallery(uri)
            update({ status: "done", file: { url, uri, mimeType } })
        } catch (error) {
            update(toFailure(error))
        }
    }, [sharedText])

    useEffect(() => {
        start()
        return () => {
            currentRun.current++
        }
    }, [start])

    return { state, retry: start }
}
