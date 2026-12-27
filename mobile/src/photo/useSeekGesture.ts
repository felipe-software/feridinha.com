import { GestureRecognizerState, LongPressGestureRecognizer } from "nitro-ui-renderer"
import { useEffect, useRef, useState } from "react"

const clamp = (value: number) => Math.max(0, Math.min(1, value))

export const useSeekGesture = (onSeek: (progress: number) => void) => {
    const [dragged, setDragged] = useState<number>()
    const latest = useRef(onSeek)

    useEffect(() => {
        latest.current = onSeek
    })

    const [gesture] = useState(() => {
        const press = new LongPressGestureRecognizer()
        press.minimumPressDuration = 0
        press.onLongPress = (_, view) => {
            const progress = clamp(press.location(view).x / view.getFrame().width)
            const isDragging =
                press.state === GestureRecognizerState.Began || press.state === GestureRecognizerState.Changed
            setDragged(isDragging ? progress : undefined)
            if (press.state === GestureRecognizerState.Ended) latest.current(progress)
        }
        return press
    })

    return { gesture, dragged }
}
