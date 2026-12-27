import { View } from "nitro-ui-renderer"
import { useMotion } from "@/hooks/useMotion"
import { useWindowSize } from "@/hooks/useWindowSize"
import { colors } from "@/theme/colors"
import { EASE } from "@/theme/motion"

const COVER_SLACK = 1.15
const CLOSING = { duration: 800, delay: 200, curve: EASE.swoop }

const ClosingCircle = ({ y }: { y: number }) => {
    const { width, height } = useWindowSize()
    const view = useMotion({ scale: 0 }, CLOSING, { start: { scale: 1 } })
    const radius = Math.hypot(width / 2, Math.max(y, height - y)) * COVER_SLACK
    return (
        <View
            ref={view}
            isUserInteractionEnabled={false}
            layout={{
                position: "absolute",
                top: y - radius,
                left: width / 2 - radius,
                width: radius * 2,
                height: radius * 2,
            }}
            style={{ background: colors.purple, cornerRadius: radius }}
        />
    )
}

export default ClosingCircle
