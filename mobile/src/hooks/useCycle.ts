import { useEffect, useState } from "react"

export const useCycle = <Step extends { duration: number }>(steps: readonly Step[], headStart = 0) => {
    const [turn, setTurn] = useState(0)
    const step = steps[turn % steps.length]!
    const duration = turn === 0 ? step.duration + headStart : step.duration

    useEffect(() => {
        const timeout = setTimeout(() => setTurn(turn + 1), duration)
        return () => clearTimeout(timeout)
    }, [duration, turn])

    return [step, turn] as const
}
