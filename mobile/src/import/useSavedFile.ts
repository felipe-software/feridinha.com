import { useCallback, useEffect, useRef, useState } from "react"
import { messages } from "@/i18n"
import { ImportError, LoginNeededError, PermanentError } from "@/import/importPost"

export type SavedFile = { url: string; uri: string; mimeType: string }

export type FileState =
    | { status: "loading"; progress: number }
    | { status: "done"; file: SavedFile }
    | { status: "limit"; link?: string }
    | { status: "error"; message: string; canRetry: boolean }

export type LoadFile = (onProgress: (progress: number) => void) => Promise<SavedFile>

const toFailure = (error: unknown): FileState => {
    if (error instanceof LoginNeededError) return { status: "limit", link: error.link }
    const message = error instanceof ImportError ? error.message : messages.downloadError
    return { status: "error", message, canRetry: !(error instanceof PermanentError) }
}

export const useSavedFile = (load: LoadFile) => {
    const [state, setState] = useState<FileState>({ status: "loading", progress: 0 })
    const currentRun = useRef(0)

    const start = useCallback(async () => {
        const run = ++currentRun.current
        const update = (next: FileState) => run === currentRun.current && setState(next)
        update({ status: "loading", progress: 0 })
        try {
            update({ status: "done", file: await load((progress) => update({ status: "loading", progress })) })
        } catch (error) {
            update(toFailure(error))
        }
    }, [load])

    useEffect(() => {
        start()
        return () => {
            currentRun.current++
        }
    }, [start])

    return { state, retry: start }
}
