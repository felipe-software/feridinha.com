import type { ReactNode } from "react"
import { useWindowDimensions, View } from "react-native"
import Animated from "react-native-reanimated"
import { useMounted } from "@/hooks/useMounted"
import { EASE } from "@/theme/motion"

type Props = { isOpen: boolean; offset?: number; children: ReactNode }

const DemoSheet = ({ isOpen, offset = 0, children }: Props) => {
    const { height } = useWindowDimensions()
    const isMounted = useMounted()
    const isUp = isMounted && isOpen
    return (
        <Animated.View
            className="absolute inset-0 overflow-hidden rounded-t-[28px] bg-list"
            style={{
                transform: [{ translateY: isUp ? offset : height }],
                transition: isUp ? `transform 500ms ${EASE.spring}` : "transform 250ms ease-in",
            }}
        >
            <View className="absolute top-2.5 h-1 w-9 self-center rounded-full bg-list-muted" />
            {children}
        </Animated.View>
    )
}

export default DemoSheet
