import { Pressable, View } from "react-native"
import Animated, { useReducedMotion } from "react-native-reanimated"
import Glyph from "@/components/Glyph"
import DoneCheck from "@/components/onboarding/DoneCheck"
import DiscRing from "@/components/onboarding/DiscRing"
import TappingHand from "@/components/onboarding/TappingHand"
import { messages } from "@/i18n"
import { glyphs } from "@/icons/glyphs"
import { colors } from "@/theme"
import { EASE } from "@/theme/motion"

const DISC_SIZE = 270
const DONE_SIZE = 230
const GLYPH_SIZE = 124
const MOVE_DELAY = 880

type Props = { isDone: boolean; y: number; doneY?: number; onPress: () => void }

const ShareDisc = ({ isDone, y, doneY, onPress }: Props) => {
    const isReduced = useReducedMotion()
    const isMoved = isDone && doneY !== undefined
    const moveDelay = isMoved ? MOVE_DELAY : 0

    return (
        <View
            pointerEvents="box-none"
            className="absolute self-center"
            style={{ top: y - DISC_SIZE / 2, width: DISC_SIZE, height: DISC_SIZE }}
        >
            {!isDone && !isReduced && <DiscRing scale={1.22} duration={1500} isLooping />}
            {isDone && <DiscRing scale={1.9} duration={700} delay={620} />}
            <Animated.View
                className="absolute inset-0"
                style={{
                    transform: [
                        { translateY: isMoved ? doneY - y : 0 },
                        { scale: isMoved ? DONE_SIZE / DISC_SIZE : 1 },
                    ],
                    transition: `transform 850ms ${EASE.swoop} ${moveDelay}ms`,
                }}
            >
                <Pressable
                    accessibilityLabel={messages.share}
                    accessibilityRole="button"
                    android_ripple={{ color: colors.listTile, foreground: true }}
                    disabled={isDone}
                    importantForAccessibility={isDone ? "no-hide-descendants" : "yes"}
                    onPress={onPress}
                    className="flex-1 items-center justify-center overflow-hidden rounded-full bg-white"
                >
                    <Animated.View
                        style={{
                            opacity: isDone ? 0 : 1,
                            transform: [
                                { translateX: isDone ? 70 : 0 },
                                { translateY: isDone ? -70 : 0 },
                                { scale: isDone ? 0.2 : 1 },
                                { rotate: isDone ? "30deg" : "0deg" },
                            ],
                            transition: "opacity 320ms ease-in, transform 320ms ease-in",
                        }}
                    >
                        <Glyph shape={glyphs.instagramShare} size={GLYPH_SIZE} color={colors.purple} />
                    </Animated.View>
                </Pressable>
                {isDone && <DoneCheck size={DISC_SIZE} />}
            </Animated.View>
            {!isDone && !isReduced && <TappingHand />}
        </View>
    )
}

export default ShareDisc
