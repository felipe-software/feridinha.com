import { View, type ViewRef } from "nitro-ui-renderer"
import type { ReactNode, RefCallback } from "react"
import { useMotion } from "@/hooks/useMotion"
import { EASE } from "@/theme/motion"

const HIDDEN_X = 32
const TIMING = { duration: 250, curve: EASE.inOut }

type Props = {
    isShown: boolean
    contentRef: RefCallback<ViewRef>
    children: ReactNode
}

const ActionRail = ({ isShown, contentRef, children }: Props) => {
    const mover = useMotion({ opacity: isShown ? 1 : 0, x: isShown ? 0 : HIDDEN_X }, TIMING)
    return (
        <View ref={mover} isUserInteractionEnabled={isShown}>
            <View ref={contentRef} layout={{ gap: 12 }}>
                {children}
            </View>
        </View>
    )
}

export default ActionRail
