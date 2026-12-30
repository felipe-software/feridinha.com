import type { SiteId } from "@/utils/config"

export type ImportRequest = { link: string }
export type OpenRequest = { openUrl: string }
export type FileRequest = { fileName: string; siteId: SiteId }
export type ImportResult = { url: string } | { error: string | null }
