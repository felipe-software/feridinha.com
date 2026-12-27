import FileThumb from "@/components/gallery/FileThumb"
import ImageThumb from "@/components/gallery/ImageThumb"
import VideoThumb from "@/components/gallery/VideoThumb"
import { getMediaKind } from "@/history/mediaKind"
import type { Upload } from "@/history/types"

type Props = { upload: Pick<Upload, "name" | "mimeType">; hasDuration?: boolean }

const UploadThumb = ({ upload: { name, mimeType }, hasDuration }: Props) => {
    const kind = getMediaKind(mimeType)
    if (kind === "image") return <ImageThumb name={name} />
    if (kind === "video") return <VideoThumb name={name} hasDuration={hasDuration} />
    return <FileThumb name={name} />
}

export default UploadThumb
