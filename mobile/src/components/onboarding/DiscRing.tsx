import Animated from "react-native-reanimated"

type Props = { scale: number; duration: number; delay?: number; isLooping?: boolean }

const DiscRing = ({ scale, duration, delay = 0, isLooping }: Props) => (
    <Animated.View
        pointerEvents="none"
        className="absolute inset-0 rounded-full border-[5px] border-white"
        style={{
            animationName: {
                from: { opacity: 0.9, transform: [{ scale: 1 }] },
                to: { opacity: 0, transform: [{ scale }] },
            },
            animationDuration: duration,
            animationDelay: delay,
            animationTimingFunction: "ease-out",
            animationIterationCount: isLooping ? "infinite" : 1,
            animationFillMode: "both",
        }}
    />
)

export default DiscRing
