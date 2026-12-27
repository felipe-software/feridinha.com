import { memo } from "react"
import { Pressable } from "react-native"
import Animated from "react-native-reanimated"
import Glyph from "@/components/Glyph"
import UploadThumb from "@/components/gallery/UploadThumb"
import { getMediaKind } from "@/history/mediaKind"
import type { Upload } from "@/history/types"
import { glyphs } from "@/icons/glyphs"

export const STRIP_ITEM_WIDTH = 34
export const STRIP_ITEM_GAP = 3
const ITEM_HEIGHT = 36
const CURRENT_SCALE = 1.25
const CURRENT_MARGIN = 8

type Props = { upload: Upload; index: number; side: number; onPress: (index: number) => void }

const PhotoStripItem = ({ upload, index, side, onPress }: Props) => {
    const isCurrent = side === 0
    const isFile = getMediaKind(upload.mimeType) === "file"
    return (
        <Animated.View
            style={{
                width: STRIP_ITEM_WIDTH,
                height: ITEM_HEIGHT,
                marginRight: STRIP_ITEM_GAP,
                opacity: isCurrent ? 1 : 0.6,
                transform: [{ translateX: side * CURRENT_MARGIN }, { scale: isCurrent ? CURRENT_SCALE : 1 }],
                transition: "transform 180ms ease-out, opacity 180ms ease-out",
            }}
        >
            <Pressable
                importantForAccessibility="no"
                onPress={() => onPress(index)}
                className="absolute inset-0 items-center justify-center overflow-hidden bg-surface"
            >
                {isFile ? <Glyph shape={glyphs.file} size={18} /> : <UploadThumb upload={upload} />}
            </Pressable>
        </Animated.View>
    )
}

export default memo(PhotoStripItem)
