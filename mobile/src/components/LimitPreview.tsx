import { useEffect, useState } from "react"
import { Animated, Easing, StyleSheet, View } from "react-native"
import Svg, { Path } from "react-native-svg"
import { LIMIT_MB } from "@/config"
import { colors } from "@/theme"

const NUMBER_DELAY = 350
const NUMBER_DURATION = 250
const RISE_DELAY = 900
const RISE_DURATION = 1300
const WAVE_HEIGHT = 28
const HIDDEN_DEPTH = 200
const START_LEVEL = LIMIT_MB.anonymous / LIMIT_MB.account
const ease = Easing.inOut(Easing.cubic)

export const LIMIT_NUMBER_HEIGHT = 124

type Props = { width: number; height: number; footerHeight: number; isShown: boolean }

const drawWave = (width: number) => {
    const middle = WAVE_HEIGHT / 2
    const crests = [1, 1.5, 2].map((position) => `T${width * position} ${middle}`)
    return `M0 ${middle}Q${width / 4} ${-middle} ${width / 2} ${middle}${crests.join("")}V${WAVE_HEIGHT + 1}H0Z`
}

const LimitPreview = ({ width, height, footerHeight, isShown }: Props) => {
    const [rise] = useState(() => new Animated.Value(0))
    const [entrance] = useState(() => new Animated.Value(0))
    const [drift] = useState(() => new Animated.Value(0))
    const [limit, setLimit] = useState(LIMIT_MB.anonymous)

    useEffect(() => {
        if (!isShown) return
        const startsAt = performance.now() + RISE_DELAY
        const count = () => {
            const progress = Math.min(1, Math.max(0, (performance.now() - startsAt) / RISE_DURATION))
            setLimit(Math.round(LIMIT_MB.anonymous + (LIMIT_MB.account - LIMIT_MB.anonymous) * ease(progress)))
            if (progress < 1) frame = requestAnimationFrame(count)
        }
        let frame = requestAnimationFrame(count)
        const animation = Animated.parallel([
            Animated.timing(entrance, {
                toValue: 1,
                delay: NUMBER_DELAY,
                duration: NUMBER_DURATION,
                useNativeDriver: true,
            }),
            Animated.timing(rise, {
                toValue: 1,
                delay: RISE_DELAY,
                duration: RISE_DURATION,
                easing: ease,
                useNativeDriver: true,
            }),
            Animated.timing(drift, {
                toValue: 1,
                duration: RISE_DELAY + RISE_DURATION,
                easing: Easing.linear,
                useNativeDriver: true,
            }),
        ])
        animation.start()
        return () => {
            cancelAnimationFrame(frame)
            animation.stop()
        }
    }, [drift, entrance, isShown, rise])

    const translateY = rise.interpolate({
        inputRange: [0, 1],
        outputRange: [height * (1 - START_LEVEL), -WAVE_HEIGHT],
    })
    const translateX = drift.interpolate({ inputRange: [0, 1], outputRange: [0, -width] })

    return (
        <View importantForAccessibility="no-hide-descendants" pointerEvents="none" style={styles.poster}>
            <Animated.View style={{ transform: [{ translateY }] }}>
                <Animated.View style={{ width: width * 2, transform: [{ translateX }] }}>
                    <Svg width={width * 2} height={WAVE_HEIGHT}>
                        <Path d={drawWave(width)} fill={colors.purple} />
                    </Svg>
                </Animated.View>
                <View style={[styles.liquid, { height: height + HIDDEN_DEPTH }]} />
            </Animated.View>
            <Animated.Text
                allowFontScaling={false}
                numberOfLines={1}
                style={[
                    styles.limit,
                    {
                        top: height - footerHeight - LIMIT_NUMBER_HEIGHT,
                        fontSize: width * 0.26,
                        opacity: entrance,
                    },
                ]}
            >
                {limit}MB
            </Animated.Text>
        </View>
    )
}

const styles = StyleSheet.create({
    poster: { ...StyleSheet.absoluteFill, backgroundColor: colors.baseDark },
    liquid: { marginTop: -1, backgroundColor: colors.purple },
    limit: {
        position: "absolute",
        left: 16,
        color: colors.foreground,
        lineHeight: LIMIT_NUMBER_HEIGHT,
        fontWeight: "900",
        letterSpacing: -4,
    },
})

export default LimitPreview
