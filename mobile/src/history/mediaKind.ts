export type MediaKind = "image" | "video" | "file"

export const getMediaKind = (mimeType: string): MediaKind => {
    if (mimeType.startsWith("image/")) return "image"
    if (mimeType.startsWith("video/")) return "video"
    return "file"
}
