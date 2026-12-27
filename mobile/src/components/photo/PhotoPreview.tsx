import Animated from "react-native-reanimated"
import UploadThumb from "@/components/gallery/UploadThumb"
import LoadedThumb from "@/components/photo/LoadedThumb"
import type { Upload } from "@/history/types"
import { getOpenPhoto } from "@/photo/openPhoto"
import type { Rect } from "@/photo/rect"

export const PREVIEW_FADE = 120

type Props = { upload: Upload; frame: Rect; isShown: boolean }

const PhotoPreview = ({ upload, frame: { x, y, width, height }, isShown }: Props) => {
    const { name, thumb } = getOpenPhoto()
    return (
        <Animated.View
            pointerEvents="none"
            className="absolute"
            style={{
                left: x,
                top: y,
                width,
                height,
                opacity: isShown ? 1 : 0,
                transition: `opacity 0ms ${PREVIEW_FADE}ms`,
            }}
        >
            {thumb && name === upload.name ? (
                <LoadedThumb thumb={thumb} />
            ) : (
                <UploadThumb upload={upload} />
            )}
        </Animated.View>
    )
}

export default PhotoPreview
