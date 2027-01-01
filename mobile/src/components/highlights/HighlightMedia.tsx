import { Picture, Video } from "app-media"
import { useState } from "react"
import type { Highlight } from "@/highlights/types"
import { getThumb } from "@/history/mediaFile"
import { getMediaKind } from "@/history/mediaKind"
import { getUploadUrl } from "@/history/uploadUrl"
import { FILL } from "@/theme/layout"

type Props = { highlight: Highlight }

const HighlightMedia = ({ highlight: { name, mimeType } }: Props) => {
    const [hasFailed, setHasFailed] = useState(false)
    const kind = getMediaKind(mimeType)
    const preview = getThumb(name, kind)
    const Original = kind === "video" ? Video : Picture
    const isMoving = kind === "video" || mimeType === "image/gif"

    return (
        <>
            {preview && <Picture uri={preview} onFail={() => setHasFailed(true)} layout={FILL} />}
            {(isMoving || hasFailed) && <Original uri={getUploadUrl(name)} layout={FILL} />}
        </>
    )
}

export default HighlightMedia
