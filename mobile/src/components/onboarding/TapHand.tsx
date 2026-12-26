import Animated from "react-native-reanimated"
import HandGlyph from "@/components/onboarding/HandGlyph"
import { EASE } from "@/theme/motion"

const HAND_SIZE = 42

type Props = { x: number; y: number; isShown: boolean; isPressed: boolean }

const TapHand = ({ x, y, isShown, isPressed }: Props) => (
    <Animated.View
        className="absolute top-0 left-0 size-0"
        style={{
            opacity: isShown ? 1 : 0,
            transform: [{ translateX: x }, { translateY: y }],
            transition: `opacity 250ms ease, transform ${isPressed ? 900 : 550}ms ${isPressed ? EASE.drag : EASE.glide}`,
        }}
    >
        <Animated.View
            className="absolute -top-9 -left-9 size-18 rounded-full border-4 border-purple"
            style={{
                opacity: isPressed ? 1 : 0,
                transform: [{ scale: isPressed ? 1 : 0.35 }],
                transition: "opacity 200ms ease, transform 250ms ease-out",
            }}
        />
        <Animated.View
            className="absolute -top-px -left-3.75"
            style={{
                transform: [{ scale: isPressed ? 0.86 : 1 }],
                transformOrigin: "15px 0px",
                transition: "transform 200ms ease",
            }}
        >
            <HandGlyph size={HAND_SIZE} />
        </Animated.View>
    </Animated.View>
)

export default TapHand
