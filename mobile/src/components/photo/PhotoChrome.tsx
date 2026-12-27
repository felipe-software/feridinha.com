import type { ReactNode } from "react"
import Animated from "react-native-reanimated"

type Props = { isShown: boolean; children: ReactNode }

const PhotoChrome = ({ isShown, children }: Props) => (
    <Animated.View
        pointerEvents={isShown ? "box-none" : "none"}
        className="absolute inset-0"
        style={{ opacity: isShown ? 1 : 0, transition: "opacity 200ms ease-out" }}
    >
        {children}
    </Animated.View>
)

export default PhotoChrome
