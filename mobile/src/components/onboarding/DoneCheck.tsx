import Animated, { cubicBezier } from "react-native-reanimated"
import Svg, { Path } from "react-native-svg"
import { colors } from "@/theme"

const DoneCheck = ({ size }: { size: number }) => (
    <Animated.View
        pointerEvents="none"
        className="absolute inset-0"
        style={{
            animationName: {
                from: { transform: [{ scale: 0 }, { rotate: "-50deg" }] },
                to: { transform: [{ scale: 1 }, { rotate: "0deg" }] },
            },
            animationDuration: 600,
            animationDelay: 200,
            animationTimingFunction: cubicBezier(0.22, 1.12, 0.36, 1),
            animationFillMode: "both",
        }}
    >
        <Svg width={size} height={size} viewBox="-10.6 -10.6 21.2 21.2">
            <Path
                d="M-4.5 0.35L-1.35 3.45L4.6 -3.15"
                fill="none"
                stroke={colors.purple}
                strokeWidth={2.9}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    </Animated.View>
)

export default DoneCheck
