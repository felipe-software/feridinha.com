import { Motion, type MotionTarget, type MotionTiming } from "app-controls"
import type { ViewRef } from "nitro-ui-renderer"
import { useLayoutEffect, useRef } from "react"

type Options = { fade?: MotionTiming; start?: MotionTarget; onEnd?: () => void }

const move = (
    view: ViewRef,
    { opacity, ...rest }: MotionTarget,
    timing: MotionTiming,
    fade: MotionTiming,
    onEnd?: () => void,
) => {
    if (opacity !== undefined) Motion.animate(view, { opacity }, fade)
    Motion.animate(view, rest, timing, onEnd)
}

export const useMotion = (
    target: MotionTarget,
    timing: MotionTiming,
    { fade = timing, start, onEnd }: Options = {},
) => {
    const view = useRef<ViewRef>(null)
    const isPlaced = useRef(false)
    const { opacity, x, y, scale, rotation } = target

    useLayoutEffect(() => {
        if (!view.current) return
        const isEntering = !isPlaced.current
        isPlaced.current = true
        if (isEntering) Motion.set(view.current, start ?? target)
        if (!isEntering || start) move(view.current, target, timing, fade, onEnd)
    }, [opacity, x, y, scale, rotation])

    return view
}
