import { Motion } from "app-controls"
import { View, type ViewRef } from "nitro-ui-renderer"
import { useLayoutEffect, useRef, type ReactNode } from "react"
import { EASE } from "@/theme/motion"
import { FILL } from "@/theme/layout"

type Props = { isLeaving: boolean; duration: number; onLeft: () => void; children: ReactNode }

const FadeLayer = ({ isLeaving, duration, onLeft, children }: Props) => {
    const view = useRef<ViewRef>(null)
    const latest = useRef(onLeft)

    useLayoutEffect(() => {
        latest.current = onLeft
    })

    useLayoutEffect(() => {
        if (!view.current) return
        const timing = { duration, curve: EASE.inOut }
        if (isLeaving) return Motion.animate(view.current, { opacity: 0 }, timing, () => latest.current())
        Motion.set(view.current, { opacity: 0 })
        Motion.animate(view.current, { opacity: 1 }, timing)
    }, [duration, isLeaving])

    return (
        <View ref={view} isUserInteractionEnabled={!isLeaving} layout={FILL}>
            {children}
        </View>
    )
}

export default FadeLayer
