import { useEffect, useRef, useState, type ReactNode } from "react"
import { Animated, BackHandler, PanResponder, Pressable, StyleSheet, View } from "react-native"
import { messages } from "@/i18n"
import { colors } from "@/theme"

const OVERSHOOT_SPACE = 64
const RESIZE_DELAY = 110
const DRAG_START = 6
const FAST_SWIPE = 0.8
const CLOSING_SHARE = 0.3
const SPRING = { stiffness: 210, damping: 24, mass: 1, useNativeDriver: true }

type Props = {
    isOpen: boolean
    height: number
    maxHeight: number
    footer: ReactNode
    children: ReactNode
    onCloseRequest: () => void
    onClosed: () => void
}

const BottomSheet = ({ isOpen, height, maxHeight, footer, children, onCloseRequest, onClosed }: Props) => {
    const [shownHeight] = useState(() => new Animated.Value(0))
    const [offset] = useState(() => new Animated.Value(maxHeight))
    const [scrim] = useState(() => new Animated.Value(0))
    const currentHeight = useRef(0)
    const latest = useRef({ onCloseRequest, onClosed })

    useEffect(() => {
        latest.current = { onCloseRequest, onClosed }
    })

    useEffect(() => {
        if (!height) return
        const isFirstHeight = !currentHeight.current
        currentHeight.current = height
        if (!isFirstHeight) {
            Animated.spring(shownHeight, { ...SPRING, delay: RESIZE_DELAY, toValue: height }).start()
            return
        }
        shownHeight.setValue(height)
        offset.setValue(height)
        Animated.spring(offset, { ...SPRING, toValue: 0 }).start()
        Animated.timing(scrim, { toValue: 1, duration: 250, useNativeDriver: true }).start()
    }, [height, offset, scrim, shownHeight])

    useEffect(() => {
        if (isOpen) return
        const closing = { duration: 220, useNativeDriver: true }
        Animated.parallel([
            Animated.timing(offset, { ...closing, toValue: currentHeight.current + OVERSHOOT_SPACE }),
            Animated.timing(scrim, { ...closing, toValue: 0 }),
        ]).start(() => latest.current.onClosed())
    }, [isOpen, offset, scrim])

    useEffect(() => {
        const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
            latest.current.onCloseRequest()
            return true
        })
        return () => subscription.remove()
    }, [])

    const [{ panHandlers }] = useState(() => {
        const settle = () => Animated.spring(offset, { ...SPRING, toValue: 0 }).start()
        return PanResponder.create({
            onMoveShouldSetPanResponder: (_, { dx, dy }) => dy > DRAG_START && dy > Math.abs(dx),
            onPanResponderMove: (_, { dy }) => offset.setValue(Math.max(0, dy)),
            onPanResponderRelease: (_, { dy, vy }) => {
                const isClosing = vy > FAST_SWIPE || dy > currentHeight.current * CLOSING_SHARE
                if (isClosing) latest.current.onCloseRequest()
                else settle()
            },
            onPanResponderTerminate: settle,
        })
    })

    const hiddenHeight = Animated.subtract(maxHeight, shownHeight)

    return (
        <View style={StyleSheet.absoluteFill}>
            <Animated.View style={[styles.scrim, { opacity: scrim }]}>
                <Pressable
                    accessibilityLabel={messages.close}
                    onPress={onCloseRequest}
                    style={StyleSheet.absoluteFill}
                />
            </Animated.View>
            <View pointerEvents="box-none" style={styles.column}>
                <Animated.View
                    {...panHandlers}
                    style={[
                        styles.surface,
                        {
                            height: maxHeight + OVERSHOOT_SPACE,
                            transform: [{ translateY: Animated.add(offset, hiddenHeight) }],
                        },
                    ]}
                >
                    {children}
                    <View style={styles.handle} />
                </Animated.View>
                <Animated.View
                    pointerEvents="box-none"
                    style={[styles.footer, { transform: [{ translateY: offset }] }]}
                >
                    {footer}
                </Animated.View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
    column: { flex: 1, width: "100%", maxWidth: 480, alignSelf: "center" },
    surface: {
        position: "absolute",
        right: 0,
        bottom: -OVERSHOOT_SPACE,
        left: 0,
        overflow: "hidden",
        borderTopLeftRadius: 34,
        borderTopRightRadius: 34,
        backgroundColor: colors.base,
    },
    handle: {
        position: "absolute",
        top: 10,
        alignSelf: "center",
        width: 32,
        height: 4,
        borderRadius: 2,
        backgroundColor: colors.foreground,
        opacity: 0.55,
    },
    footer: { position: "absolute", right: 0, bottom: 0, left: 0 },
})

export default BottomSheet
