import type { MediaFile, MediaKind } from "app-media"
import { THUMB_URL } from "@/config"
import { getLocalFile } from "@/history/localFiles"
import { getMediaKind } from "@/history/mediaKind"
import type { Upload } from "@/history/types"
import { getUploadUrl } from "@/history/uploadUrl"
import { messages } from "@/i18n"

const IMAGE_THUMB = "cdn-cgi/image/width=720,height=720,fit=scale-down,format=webp,anim=false"
const VIDEO_THUMB = "cdn-cgi/media/mode=frame,time=0s,width=720,height=720,fit=scale-down"

const files = new WeakMap<Upload, MediaFile>()

export const getThumb = (name: string, kind: MediaKind) => {
    if (kind === "file") return undefined
    const options = kind === "image" ? IMAGE_THUMB : VIDEO_THUMB
    return `${THUMB_URL}/${options}/${THUMB_URL}/${name}`
}

const createFile = ({ name, mimeType }: Upload): MediaFile => {
    const kind = getMediaKind(mimeType)
    const localUri = getLocalFile(name)
    return {
        name,
        kind,
        uri: localUri ?? getUploadUrl(name),
        thumb: localUri ? undefined : getThumb(name, kind),
        label: `${messages[kind]} ${name}`,
    }
}

export const getMediaFile = (upload: Upload) => {
    const known = files.get(upload)
    if (known) return known
    const file = createFile(upload)
    files.set(upload, file)
    return file
}
