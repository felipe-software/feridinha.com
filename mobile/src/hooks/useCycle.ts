import { useEffect, useState } from "react"

export const useCycle = <Step extends { duration: number }>(steps: readonly Step[]) => {
    const [index, setIndex] = useState(0)
    const step = steps[index]!
    const stepCount = steps.length

    useEffect(() => {
        const timeout = setTimeout(() => setIndex((index + 1) % stepCount), step.duration)
        return () => clearTimeout(timeout)
    }, [index, step.duration, stepCount])

    return step
}
