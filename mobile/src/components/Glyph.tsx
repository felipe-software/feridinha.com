import Svg, { Path } from "react-native-svg"
import type { GlyphShape } from "@/icons/glyphs"
import { colors } from "@/theme"

type Props = { shape: GlyphShape; size: number; color?: string }

const Glyph = ({ shape: { viewBox, d, isOutlined }, size, color = colors.foreground }: Props) => (
    <Svg width={size} height={size} viewBox={viewBox}>
        <Path
            d={d}
            fill={isOutlined ? "none" : color}
            fillRule="evenodd"
            stroke={isOutlined ? color : undefined}
            strokeWidth={isOutlined ? 2 : 0}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
)

export default Glyph
