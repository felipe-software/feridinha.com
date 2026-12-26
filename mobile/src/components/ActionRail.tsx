import type { ReactNode } from "react"
import type { LayoutChangeEvent } from "react-native"
import Animated from "react-native-reanimated"

type Props = { isShown: boolean; onLayout: (event: LayoutChangeEvent) => void; children: ReactNode }

const ActionRail = ({ isShown, onLayout, children }: Props) => (
    <Animated.View
        onLayout={onLayout}
        pointerEvents={isShown ? "auto" : "none"}
        className="gap-3"
        style={{
            opacity: isShown ? 1 : 0,
            transform: [{ translateX: isShown ? 0 : 32 }],
            transition: "opacity 250ms ease-in-out, transform 250ms ease-in-out",
        }}
    >
        {children}
    </Animated.View>
)

export default ActionRail
