import { useWindowScene } from "nitro-ui-renderer"
import { useEffect, useRef } from "react"

export const useResume = (onResume: () => void) => {
    const scene = useWindowScene()
    const latest = useRef(onResume)

    useEffect(() => {
        latest.current = onResume
    })

    useEffect(() => {
        const subscription = scene.addOnActivationStateChangedListener((state) => {
            if (state === "foreground-active") latest.current()
        })
        return () => subscription.remove()
    }, [scene])
}
