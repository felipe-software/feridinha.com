import { useCallback, useEffect, useState } from "react"
import type { Turned } from "@/photo/photoFrame"

export const usePhotoTurn = (currentName: string) => {
    const [turned, setTurned] = useState<Turned>()
    const isCurrent = turned?.name === currentName

    const turn = useCallback((name: string, quarters: number) => {
        setTurned((current) => {
            if (quarters) return { name, quarters }
            return current?.name === name ? undefined : current
        })
    }, [])

    useEffect(() => {
        if (!isCurrent) setTurned(undefined)
    }, [isCurrent])

    return { turned: isCurrent ? turned : undefined, turn }
}
