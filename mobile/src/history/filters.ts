import { getMediaKind } from "@/history/mediaKind"
import type { Network, Upload } from "@/history/types"

export const NETWORKS: Network[] = ["INSTAGRAM", "TIKTOK", "TWITTER", "REDDIT"]

export type Filter = "all" | "videos" | "photos" | "social" | Network

export const isSocialFilter = (filter: Filter) => filter === "social" || NETWORKS.some((network) => network === filter)

const matchesFilter = ({ mimeType, origin }: Upload, filter: Filter) => {
    if (filter === "all") return true
    if (filter === "videos") return getMediaKind(mimeType) === "video"
    if (filter === "photos") return getMediaKind(mimeType) === "image"
    if (filter === "social") return NETWORKS.some((network) => network === origin)
    return origin === filter
}

export const filterUploads = (uploads: Upload[], filter: Filter) =>
    uploads.filter((upload) => matchesFilter(upload, filter))
