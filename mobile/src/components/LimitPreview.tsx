import { useEffect, useState } from "react"
import { Text, View } from "react-native"
import Animated, {
    Easing,
    interpolate,
    useAnimatedReaction,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withTiming,
} from "react-native-reanimated"
import Svg, { Path } from "react-native-svg"
import { scheduleOnRN } from "react-native-worklets"
import { LIMIT_MB } from "@/config"
import { colors } from "@/theme"

const NUMBER_DELAY = 350
const RISE_DELAY = 900
const RISE_DURATION = 1300
const WAVE_HEIGHT = 28
const HIDDEN_DEPTH = 200
const START_LEVEL = LIMIT_MB.anonymous / LIMIT_MB.account

export const LIMIT_NUMBER_HEIGHT = 124

type Props = { width: number; height: number; footerHeight: number; isShown: boolean }

const drawWave = (width: number) => {
    const middle = WAVE_HEIGHT / 2
    const crests = [1, 1.5, 2].map((position) => `T${width * position} ${middle}`)
    return `M0 ${middle}Q${width / 4} ${-middle} ${width / 2} ${middle}${crests.join("")}V${WAVE_HEIGHT + 1}H0Z`
}

const LimitPreview = ({ width, height, footerHeight, isShown }: Props) => {
    const rise = useSharedValue(0)
    const drift = useSharedValue(0)
    const [limit, setLimit] = useState(LIMIT_MB.anonymous)

    useEffect(() => {
        if (!isShown) return
        const easing = Easing.inOut(Easing.cubic)
        rise.value = withDelay(RISE_DELAY, withTiming(1, { duration: RISE_DURATION, easing }))
        drift.value = withTiming(1, { duration: RISE_DELAY + RISE_DURATION, easing: Easing.linear })
    }, [drift, isShown, rise])

    useAnimatedReaction(
        () => Math.round(interpolate(rise.value, [0, 1], [LIMIT_MB.anonymous, LIMIT_MB.account])),
        (current, previous) => {
            if (current !== previous) scheduleOnRN(setLimit, current)
        },
    )

    const liquidStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: interpolate(rise.value, [0, 1], [height * (1 - START_LEVEL), -WAVE_HEIGHT]) }],
    }))
    const waveStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -width * drift.value }] }))

    return (
        <View
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            className="absolute inset-0 bg-base-dark"
        >
            <Animated.View style={liquidStyle}>
                <Animated.View style={[{ width: width * 2 }, waveStyle]}>
                    <Svg width={width * 2} height={WAVE_HEIGHT}>
                        <Path d={drawWave(width)} fill={colors.purple} />
                    </Svg>
                </Animated.View>
                <View className="-mt-px bg-purple" style={{ height: height + HIDDEN_DEPTH }} />
            </Animated.View>
            <Animated.View
                className="absolute left-4"
                style={{
                    top: height - footerHeight - LIMIT_NUMBER_HEIGHT,
                    opacity: isShown ? 1 : 0,
                    transition: `opacity 250ms ease-in-out ${NUMBER_DELAY}ms`,
                }}
            >
                <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    className="font-black tracking-[-4px] text-foreground"
                    style={{ fontSize: width * 0.26, lineHeight: LIMIT_NUMBER_HEIGHT }}
                >
                    {limit}MB
                </Text>
            </Animated.View>
        </View>
    )
}

export default LimitPreview
