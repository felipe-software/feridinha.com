import { NETWORKS } from "@/components/landing/FeaturesBox/ExtensionDemo/networks"
import { useReducedMotion } from "motion/react"
import { useEffect, useState } from "react"

const STEPS = [
    { status: "idle", cursor: "hand", duration: 450 },
    { status: "idle", cursor: "arrow", duration: 550 },
    { status: "idle", cursor: "hand", duration: 400 },
    { status: "loading", cursor: "hand", duration: 1000 },
    { status: "done", cursor: "hand", duration: 950 },
] as const
const OPENING_STEP = -1
const OPENING_DURATION = 900

const useExtensionDemo = () => {
    const isStill = useReducedMotion()
    const [step, setStep] = useState(OPENING_STEP)
    const demoStep = Math.max(step, 0)
    const { status, cursor: stepCursor, duration } = STEPS[demoStep % STEPS.length]
    const network = NETWORKS[Math.floor(demoStep / STEPS.length) % NETWORKS.length]
    const isOpening = step === OPENING_STEP
    const movingCursor = isOpening ? "hidden" : stepCursor

    useEffect(() => {
        if (isStill) return
        const timer = setTimeout(() => setStep(step + 1), isOpening ? OPENING_DURATION : duration)
        return () => clearTimeout(timer)
    }, [isStill, isOpening, step, duration])

    return { isPlaying: !isStill, network, status, cursor: isStill ? "hand" : movingCursor } as const
}

export default useExtensionDemo
