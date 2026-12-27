import { ActivityIndicator, Pressable } from "react-native"
import Glyph from "@/components/Glyph"
import type { GlyphShape } from "@/icons/glyphs"
import { colors } from "@/theme"

const ICON_SIZE = 24
const RIPPLE = { color: colors.listGlyph, foreground: true }

type Props = {
    shape: GlyphShape
    label: string
    onPress: () => void
    isLoading?: boolean
    className?: string
}

const GlyphButton = ({ shape, label, onPress, isLoading, className = "" }: Props) => (
    <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ busy: isLoading }}
        disabled={isLoading}
        android_ripple={RIPPLE}
        onPress={onPress}
        className={`size-12 items-center justify-center overflow-hidden rounded-full ${className}`}
    >
        {isLoading ? (
            <ActivityIndicator size={ICON_SIZE} color={colors.foreground} />
        ) : (
            <Glyph shape={shape} size={ICON_SIZE} />
        )}
    </Pressable>
)

export default GlyphButton
