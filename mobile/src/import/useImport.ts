import { setStringAsync } from "expo-clipboard"
import { useCallback, useEffect, useRef, useState } from "react"
import { messages } from "@/i18n"
import { readClipboard } from "@/import/clipboardLink"
import { ImportError, importPost, UnsupportedLinkError, type ImportedFile } from "@/import/importPost"

export type ImportState =
    | { status: "loading" }
    | { status: "done"; file: ImportedFile }
    | { status: "error"; message: string; canRetry: boolean }

const toMessage = (error: unknown) => (error instanceof ImportError ? error.message : messages.error)

export const useImport = (sharedText?: string) => {
    const [state, setState] = useState<ImportState>({ status: "loading" })
    const currentRun = useRef(0)

    const start = useCallback(async () => {
        const run = ++currentRun.current
        const update = (next: ImportState) => run === currentRun.current && setState(next)
        update({ status: "loading" })
        try {
            const file = await importPost(sharedText ?? (await readClipboard()))
            await setStringAsync(file.url)
            update({ status: "done", file })
        } catch (error) {
            update({
                status: "error",
                message: toMessage(error),
                canRetry: !(error instanceof UnsupportedLinkError),
            })
        }
    }, [sharedText])

    useEffect(() => {
        void start()
        return () => {
            currentRun.current++
        }
    }, [start])

    return { state, retry: start }
}
