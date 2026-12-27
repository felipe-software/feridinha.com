import Svg, { Path } from "react-native-svg"
import { glyphs } from "@/icons/glyphs"
import { colors } from "@/theme"

const VIEW_SIZE = 512
const OUTLINE_WIDTH = 34
const OUTLINE_ROOM = OUTLINE_WIDTH / 2
const FULL_VIEW_SIZE = VIEW_SIZE + OUTLINE_WIDTH
const FULL_VIEW = `${-OUTLINE_ROOM - 32} ${-OUTLINE_ROOM} ${FULL_VIEW_SIZE} ${FULL_VIEW_SIZE}`

const HandGlyph = ({ size }: { size: number }) => {
    const scale = size / VIEW_SIZE
    return (
        <Svg
            width={FULL_VIEW_SIZE * scale}
            height={FULL_VIEW_SIZE * scale}
            viewBox={FULL_VIEW}
            style={{ margin: -OUTLINE_ROOM * scale }}
        >
            <Path d={glyphs.hand.d} stroke={colors.baseDark} strokeWidth={OUTLINE_WIDTH} strokeLinejoin="round" />
            <Path d={glyphs.hand.d} fill={colors.foreground} />
        </Svg>
    )
}

export default HandGlyph
