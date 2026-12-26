import Animated, { cubicBezier } from "react-native-reanimated"
import FeridinhaIcon from "@/components/FeridinhaIcon"

const LoginLogo = ({ size }: { size: number }) => (
    <Animated.View
        style={{
            animationName: {
                from: { opacity: 0, transform: [{ scale: 0.6 }] },
                to: { opacity: 1, transform: [{ scale: 1 }] },
            },
            animationDuration: 600,
            animationDelay: 450,
            animationTimingFunction: cubicBezier(0.22, 1.12, 0.36, 1),
            animationFillMode: "both",
        }}
    >
        <FeridinhaIcon size={size} />
    </Animated.View>
)

export default LoginLogo
