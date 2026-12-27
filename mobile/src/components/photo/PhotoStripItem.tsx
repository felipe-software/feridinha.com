import { memo } from "react"
import { Pressable } from "react-native"
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from "react-native-reanimated"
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
const OTHER_OPACITY = 0.6

type Props = {
    upload: Upload
    index: number
    position: SharedValue<number>
    onPress: (index: number) => void
}

const PhotoStripItem = ({ upload, index, position, onPress }: Props) => {
    const isFile = getMediaKind(upload.mimeType) === "file"
    const style = useAnimatedStyle(() => {
        const side = interpolate(index - position.value, [-1, 1], [-1, 1], "clamp")
        const closeness = 1 - Math.abs(side)
        return {
            opacity: interpolate(closeness, [0, 1], [OTHER_OPACITY, 1]),
            transform: [
                { translateX: side * CURRENT_MARGIN },
                { scale: interpolate(closeness, [0, 1], [1, CURRENT_SCALE]) },
            ],
        }
    })
    return (
        <Animated.View
            style={[{ width: STRIP_ITEM_WIDTH, height: ITEM_HEIGHT, marginRight: STRIP_ITEM_GAP }, style]}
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
