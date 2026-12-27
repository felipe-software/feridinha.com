import { useViewSize, type ViewRef } from "nitro-ui-renderer"
import { useCallback, useRef } from "react"

export const useFrame = () => {
    const { ref: measure, size } = useViewSize()
    const view = useRef<ViewRef>(null)

    const attach = useCallback(
        (next: ViewRef | null) => {
            view.current = next
            const stopMeasuring = measure(next)
            return () => {
                view.current = null
                stopMeasuring?.()
            }
        },
        [measure],
    )

    return [size && view.current?.getFrame(), attach] as const
}
