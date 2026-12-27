import { View } from "nitro-ui-renderer"
import type { ReactNode } from "react"
import { useMotion } from "@/hooks/useMotion"
import { EASE } from "@/theme/motion"

const TURN = { duration: 500, curve: EASE.spring }
const FADE = { duration: 350, curve: EASE.standard }

const TurnIn = ({ isShown, children }: { isShown: boolean; children: ReactNode }) => {
    const target = isShown ? { opacity: 1, scale: 1, rotation: 0 } : { opacity: 0, scale: 0.5, rotation: -40 }
    const view = useMotion(target, TURN, { fade: FADE })
    return (
        <View ref={view} layout={{ position: "absolute" }}>
            {children}
        </View>
    )
}

export default TurnIn
