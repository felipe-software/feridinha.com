import { View } from "nitro-ui-renderer"
import type { ReactNode } from "react"
import { useMotion } from "@/hooks/useMotion"
import { EASE } from "@/theme/motion"

const DURATION = 500
export const GLYPH_ROOM = { paddingVertical: 24, marginVertical: -24 }
const START = { opacity: 0, y: 25 }

const Entrance = ({ delay, children }: { delay?: number; children: ReactNode }) => {
    const view = useMotion({ opacity: 1, y: 0 }, { duration: DURATION, delay, curve: EASE.inOut }, { start: START })
    return (
        <View ref={view} layout={GLYPH_ROOM}>
            {children}
        </View>
    )
}

export default Entrance
