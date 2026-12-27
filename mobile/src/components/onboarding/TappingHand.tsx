import Animated, { FadeIn } from "react-native-reanimated"
import HandGlyph from "@/components/onboarding/HandGlyph"

const HAND_SIZE = 84
const ENTRANCE_DELAY = 700

const TappingHand = () => (
    <Animated.View
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        entering={FadeIn.duration(250).delay(ENTRANCE_DELAY)}
        className="absolute top-[183px] left-[169px]"
    >
        <Animated.View
            className="absolute -top-9 -left-9 size-18 rounded-full border-4 border-purple"
            style={{
                animationName: {
                    "0%, 44%": { opacity: 0, transform: [{ scale: 0.35 }] },
                    "50%": { opacity: 1 },
                    "100%": { opacity: 0, transform: [{ scale: 1.25 }] },
                },
                animationDuration: 1500,
                animationIterationCount: "infinite",
                animationTimingFunction: "ease-out",
            }}
        />
        <Animated.View
            className="absolute -top-0.5 -left-7.5"
            style={{
                transformOrigin: "30px 0px",
                animationName: {
                    "0%, 30%, 100%": { transform: [{ scale: 1 }] },
                    "48%": { transform: [{ scale: 0.8 }] },
                },
                animationDuration: 1500,
                animationIterationCount: "infinite",
                animationTimingFunction: "ease-in-out",
            }}
        >
            <HandGlyph size={HAND_SIZE} />
        </Animated.View>
    </Animated.View>
)

export default TappingHand
