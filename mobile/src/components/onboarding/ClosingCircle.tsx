import { useWindowDimensions } from "react-native"
import Animated, { cubicBezier } from "react-native-reanimated"

const COVER_SLACK = 1.15

const ClosingCircle = ({ y }: { y: number }) => {
    const { width, height } = useWindowDimensions()
    const radius = Math.hypot(width / 2, Math.max(y, height - y)) * COVER_SLACK
    return (
        <Animated.View
            pointerEvents="none"
            className="absolute rounded-full bg-purple"
            style={{
                top: y - radius,
                left: width / 2 - radius,
                width: radius * 2,
                height: radius * 2,
                animationName: { from: { transform: [{ scale: 1 }] }, to: { transform: [{ scale: 0 }] } },
                animationDuration: 800,
                animationDelay: 200,
                animationTimingFunction: cubicBezier(0.5, 0, 0.12, 1),
                animationFillMode: "both",
            }}
        />
    )
}

export default ClosingCircle
