export type ImportedFile = { url: string; name: string; mimeType: string; size: number }
export type SavedFile = { url: string; uri: string; name: string; mimeType: string }

export type FileState =
    | { status: "loading"; progress: number }
    | { status: "done"; file: SavedFile }
    | { status: "limit"; link?: string }
    | { status: "error"; message: string; canRetry: boolean }

export type LoadFile = (onProgress: (progress: number) => void) => Promise<SavedFile>
