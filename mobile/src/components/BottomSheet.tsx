import { useCallback, useEffect, useRef, type ReactNode } from "react"
import { BackHandler, Pressable, View } from "react-native"
import { GestureDetector, usePanGesture } from "react-native-gesture-handler"
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated"
import { scheduleOnRN } from "react-native-worklets"
import { messages } from "@/i18n"

const OVERSHOOT_SPACE = 64
const RESIZE_DELAY = 110
const DRAG_START = 6
const SIDE_SLACK = 24
const FAST_SWIPE = 800
const CLOSING_SHARE = 0.3
const SPRING = { stiffness: 210, damping: 24, mass: 1 }
const CLOSING = { duration: 220 }

type Props = {
    isOpen: boolean
    height: number
    maxHeight: number
    footer?: ReactNode
    children: ReactNode
    onCloseRequest: () => void
    onClosed: () => void
}

const BottomSheet = ({ isOpen, height, maxHeight, footer, children, onCloseRequest, onClosed }: Props) => {
    const shownHeight = useSharedValue(0)
    const offset = useSharedValue(maxHeight)
    const scrim = useSharedValue(0)
    const latest = useRef({ height, onCloseRequest, onClosed })
    const isMeasured = height > 0

    useEffect(() => {
        latest.current = { height, onCloseRequest, onClosed }
    })

    const requestClose = useCallback(() => latest.current.onCloseRequest(), [])
    const finishClosing = useCallback(() => latest.current.onClosed(), [])

    useEffect(() => {
        if (!isMeasured) return
        shownHeight.value = latest.current.height
        offset.value = latest.current.height
        offset.value = withSpring(0, SPRING)
        scrim.value = withTiming(1, { duration: 250 })
    }, [isMeasured, offset, scrim, shownHeight])

    useEffect(() => {
        if (height) shownHeight.value = withDelay(RESIZE_DELAY, withSpring(height, SPRING))
    }, [height, shownHeight])

    useEffect(() => {
        if (isOpen) return
        scrim.value = withTiming(0, CLOSING)
        offset.value = withTiming(latest.current.height + OVERSHOOT_SPACE, CLOSING, () => scheduleOnRN(finishClosing))
    }, [finishClosing, isOpen, offset, scrim])

    useEffect(() => {
        const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
            requestClose()
            return true
        })
        return () => subscription.remove()
    }, [requestClose])

    const drag = usePanGesture({
        activeOffsetY: DRAG_START,
        failOffsetX: [-SIDE_SLACK, SIDE_SLACK],
        onUpdate: ({ translationY }) => {
            offset.value = Math.max(0, translationY)
        },
        onDeactivate: ({ canceled, translationY, velocityY }) => {
            const isClosing = velocityY > FAST_SWIPE || translationY > shownHeight.value * CLOSING_SHARE
            if (isClosing && !canceled) scheduleOnRN(requestClose)
            else offset.value = withSpring(0, SPRING)
        },
    })

    const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.value }))
    const footerStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }))
    const surfaceStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: offset.value + maxHeight - shownHeight.value }],
    }))

    return (
        <View className="absolute inset-0">
            <Animated.View className="absolute inset-0 bg-scrim" style={scrimStyle}>
                <Pressable accessibilityLabel={messages.close} onPress={onCloseRequest} className="absolute inset-0" />
            </Animated.View>
            <View pointerEvents="box-none" className="w-full max-w-120 flex-1 self-center">
                <GestureDetector gesture={drag}>
                    <Animated.View
                        className="absolute inset-x-0 overflow-hidden rounded-t-[34px] bg-base"
                        style={[{ bottom: -OVERSHOOT_SPACE, height: maxHeight + OVERSHOOT_SPACE }, surfaceStyle]}
                    >
                        {children}
                        <View className="absolute top-2.5 h-1 w-8 self-center rounded-full bg-foreground opacity-55" />
                    </Animated.View>
                </GestureDetector>
                <Animated.View pointerEvents="box-none" className="absolute inset-x-0 bottom-0" style={footerStyle}>
                    {footer}
                </Animated.View>
            </View>
        </View>
    )
}

export default BottomSheet
