import { useEffect, useState, type ReactNode } from "react"
import { Animated, StyleSheet, type LayoutChangeEvent } from "react-native"

type Props = { isShown: boolean; onLayout: (event: LayoutChangeEvent) => void; children: ReactNode }

const ActionRail = ({ isShown, onLayout, children }: Props) => {
    const [visibility] = useState(() => new Animated.Value(0))

    useEffect(() => {
        Animated.timing(visibility, { toValue: isShown ? 1 : 0, duration: 250, useNativeDriver: true }).start()
    }, [isShown, visibility])

    const translateX = visibility.interpolate({ inputRange: [0, 1], outputRange: [32, 0] })

    return (
        <Animated.View
            onLayout={onLayout}
            pointerEvents={isShown ? "auto" : "none"}
            style={[styles.rail, { opacity: visibility, transform: [{ translateX }] }]}
        >
            {children}
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    rail: { gap: 12 },
})

export default ActionRail
