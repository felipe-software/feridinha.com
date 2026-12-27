import { useCallback, useLayoutEffect, useRef } from "react"
import { useMotionStore } from "react-native-screen-transitions"
import { takeOpening } from "@/photo/openPhoto"

const PATIENCE = 400

export const useOpeningGate = () => {
    const { blockLifecycleStart, unblockLifecycleStart } = useMotionStore(({ state }) => state.actions)
    const isBlocked = useRef(false)

    const open = useCallback(() => {
        if (!isBlocked.current) return
        isBlocked.current = false
        unblockLifecycleStart()
    }, [unblockLifecycleStart])

    useLayoutEffect(() => {
        if (!takeOpening()) return
        blockLifecycleStart()
        isBlocked.current = true
        const timeout = setTimeout(open, PATIENCE)
        return () => {
            clearTimeout(timeout)
            open()
        }
    }, [blockLifecycleStart, open])

    return open
}
