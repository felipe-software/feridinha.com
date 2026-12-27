import { Image, type ImageSource } from "expo-image"
import { getLocalFile, getUploadSource } from "@/history/localFiles"
import { getMediaKind } from "@/history/mediaKind"
import { getImageThumb, getVideoThumb } from "@/history/thumbSource"
import type { Upload } from "@/history/types"

const PATIENCE = 150
const MAX_SIZE = { maxWidth: 720, maxHeight: 720 }

const getSources = ({ name, mimeType }: Upload): ImageSource[] => {
    const kind = getMediaKind(mimeType)
    const isLocal = !!getLocalFile(name)
    const original = { uri: getUploadSource(name) }
    if (kind === "image") return isLocal ? [original] : [getImageThumb(name), original]
    return kind === "video" && !isLocal ? [getVideoThumb(name)] : []
}

const loadFirst = async ([source, ...others]: ImageSource[]) => {
    if (!source) return
    try {
        return await Image.loadAsync(source, MAX_SIZE)
    } catch {
        return loadFirst(others)
    }
}

export const loadThumb = (upload: Upload) => {
    const wait = new Promise<undefined>((resolve) => setTimeout(resolve, PATIENCE))
    return Promise.race([loadFirst(getSources(upload)), wait])
}
