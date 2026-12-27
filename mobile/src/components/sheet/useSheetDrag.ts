import { Motion } from "app-controls"
import { GestureRecognizerState, PanGestureRecognizer, type ViewRef } from "nitro-ui-renderer"
import { useEffect, useRef, useState, type RefObject } from "react"
import { SPRING } from "@/theme/motion"

const FAST_SWIPE = 800
const CLOSING_SHARE = 0.3

type Options = { mover: RefObject<ViewRef | null>; shownHeight: RefObject<number>; onClose: () => void }

export const useSheetDrag = ({ mover, shownHeight, onClose }: Options) => {
    const latest = useRef(onClose)

    useEffect(() => {
        latest.current = onClose
    })

    const [drag] = useState(() => {
        const pan = new PanGestureRecognizer()
        pan.gestureRecognizerShouldBegin = (_, view) => {
            const { x, y } = pan.translation(view)
            return y > 0 && y > Math.abs(x)
        }
        pan.onPan = (_, view) => {
            if (!mover.current) return
            const { y } = pan.translation(view)
            if (pan.state === GestureRecognizerState.Changed) {
                return Motion.set(mover.current, { y: Math.max(0, y) })
            }
            if (pan.state === GestureRecognizerState.Began) return
            const isEnded = pan.state === GestureRecognizerState.Ended
            const isClosing = pan.velocity(view).y > FAST_SWIPE || y > shownHeight.current * CLOSING_SHARE
            if (isEnded && isClosing) latest.current()
            else Motion.spring(mover.current, { y: 0 }, SPRING)
        }
        return pan
    })

    return drag
}
