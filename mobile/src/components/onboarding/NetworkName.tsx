import { Text } from "react-native"
import Animated, { FadeInDown } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import Glyph from "@/components/Glyph"
import type { GlyphShape } from "@/icons/glyphs"
import { HEADER_HEIGHT, ONBOARDING_PADDING } from "@/onboarding/layout"

const NetworkName = ({ name, logo }: { name: string; logo: GlyphShape }) => {
    const { top } = useSafeAreaInsets()
    return (
        <Animated.View
            entering={FadeInDown.duration(500)}
            className="absolute flex-row items-center gap-2"
            style={{ top, left: ONBOARDING_PADDING, height: HEADER_HEIGHT }}
        >
            <Glyph shape={logo} size={26} />
            <Text maxFontSizeMultiplier={1.2} className="font-sans text-lg font-bold text-foreground">
                {name}
            </Text>
        </Animated.View>
    )
}

export default NetworkName
