import { ActivityIndicator, Pressable, Text, View } from "react-native"
import Glyph from "@/components/Glyph"
import type { GlyphShape } from "@/icons/glyphs"
import { colors } from "@/theme"

const GLYPH_SIZE = 22
const MAX_FONT_SCALE = 1.3
const LABEL_STYLE = "font-sans text-[17px] font-bold text-base-dark"

type Props = {
    glyph: GlyphShape
    color: string
    label: string
    siblingLabels: string[]
    isPending: boolean
    isDisabled: boolean
    onPress: () => void
}

const ProviderButton = ({ glyph, color, label, siblingLabels, isPending, isDisabled, onPress }: Props) => (
    <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ busy: isPending, disabled: isDisabled }}
        android_ripple={{ color: colors.listTile, foreground: true }}
        disabled={isDisabled}
        onPress={onPress}
        className={`h-14.5 flex-row items-center justify-center gap-3 overflow-hidden rounded-full bg-foreground px-6 ${isDisabled && !isPending ? "opacity-40" : ""}`}
    >
        {isPending ? (
            <ActivityIndicator size={GLYPH_SIZE} color={color} />
        ) : (
            <Glyph shape={glyph} size={GLYPH_SIZE} color={color} />
        )}
        <View>
            {siblingLabels.map((sibling) => (
                <Text key={sibling} maxFontSizeMultiplier={MAX_FONT_SCALE} className={`h-0 ${LABEL_STYLE}`}>
                    {sibling}
                </Text>
            ))}
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} className={LABEL_STYLE}>
                {label}
            </Text>
        </View>
    </Pressable>
)

export default ProviderButton
