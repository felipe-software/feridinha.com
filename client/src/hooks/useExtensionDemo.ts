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
const SLOGAN_STEP = -2
const SLOGAN_DURATION = 800
const OPENING_DURATION = 900

const getStepDuration = (step: number) => {
    if (step === SLOGAN_STEP) return SLOGAN_DURATION
    return step < 0 ? OPENING_DURATION : STEPS[step % STEPS.length].duration
}

const useExtensionDemo = ({ isAvailable, isInView }: { isAvailable: boolean; isInView: boolean }) => {
    const isStill = useReducedMotion()
    const [step, setStep] = useState(SLOGAN_STEP)
    const demoStep = Math.max(step, 0)
    const { status, cursor: stepCursor } = STEPS[demoStep % STEPS.length]
    const network = NETWORKS[Math.floor(demoStep / STEPS.length) % NETWORKS.length]
    const isPlaying = isAvailable && isInView && !isStill
    const isOpen = isAvailable && (isStill || step !== SLOGAN_STEP)
    const enteringCursor = step < 0 ? "hidden" : "arrow"
    const movingCursor = step > 0 ? stepCursor : enteringCursor
    const cursor = isStill ? "hand" : movingCursor

    useEffect(() => {
        if (!isPlaying) return
        const timer = setTimeout(() => setStep(step + 1), getStepDuration(step))
        return () => clearTimeout(timer)
    }, [isPlaying, step])

    return { isOpen, isPlaying, network, status, cursor }
}

export default useExtensionDemo
