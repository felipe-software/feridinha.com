export type ImportRequest = { link: string }
export type OpenRequest = { openUrl: string }
export type FileRequest = { fileName: string }
export type ImportResult = { url: string } | { error: string | null }
