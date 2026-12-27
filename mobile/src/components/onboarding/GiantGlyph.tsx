import Animated from "react-native-reanimated"
import Glyph from "@/components/Glyph"
import type { GlyphShape } from "@/icons/glyphs"
import { EASE } from "@/theme/motion"

type Props = { shape: GlyphShape; size: number; isShown: boolean }

const GiantGlyph = ({ shape, size, isShown }: Props) => (
    <Animated.View
        className="absolute"
        style={{
            opacity: isShown ? 1 : 0,
            transform: [{ scale: isShown ? 1 : 0.5 }, { rotate: isShown ? "0deg" : "-40deg" }],
            transition: `opacity 350ms ease, transform 500ms ${EASE.spring}`,
        }}
    >
        <Glyph shape={shape} size={size} />
    </Animated.View>
)

export default GiantGlyph
