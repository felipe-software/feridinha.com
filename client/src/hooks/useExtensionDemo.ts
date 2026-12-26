import { NETWORKS } from "@/components/landing/FeaturesBox/ExtensionDemo/networks"
import { useReducedMotion } from "motion/react"
import { useEffect, useState } from "react"

const STATUSES = ["idle", "loading", "done"] as const
const STATUS_DURATIONS = { idle: 1250, loading: 1000, done: 950 }
const SLOGAN_STEP = -1
const SLOGAN_DURATION = 800
const OPENING_DURATION = 900

const useExtensionDemo = ({ isAvailable, isInView }: { isAvailable: boolean; isInView: boolean }) => {
    const isStill = useReducedMotion()
    const [step, setStep] = useState(SLOGAN_STEP)
    const demoStep = Math.max(step, 0)
    const status = STATUSES[demoStep % STATUSES.length]
    const network = NETWORKS[Math.floor(demoStep / STATUSES.length) % NETWORKS.length]
    const isPlaying = isAvailable && isInView && !isStill
    const isOpen = isAvailable && (isStill || step !== SLOGAN_STEP)

    useEffect(() => {
        if (!isPlaying) return
        const openingDuration = step === 0 ? OPENING_DURATION : 0
        const delay = step === SLOGAN_STEP ? SLOGAN_DURATION : STATUS_DURATIONS[status] + openingDuration
        const timer = setTimeout(() => setStep(step + 1), delay)
        return () => clearTimeout(timer)
    }, [isPlaying, step, status])

    return { isOpen, isPlaying, network, status }
}

export default useExtensionDemo
