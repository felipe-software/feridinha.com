import type { ImportedFile } from "@/import/importPost"

export const PRACTICE_FILE: ImportedFile = {
    url: "https://c.feridinha.com/FaDIT.mp4",
    name: "FaDIT.mp4",
    mimeType: "video/mp4",
    size: 272188,
}

export const isPracticeText = (sharedText?: string) => !!sharedText?.includes(PRACTICE_FILE.url)
