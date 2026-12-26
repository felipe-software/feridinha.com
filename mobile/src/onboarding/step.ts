import { getItem, setItem } from "expo-secure-store"
import { useSyncExternalStore } from "react"

export type OnboardingStep = "button" | "list" | "practice" | "done" | "closed"

const SEEN_KEY = "onboardingSeen"

let currentStep: OnboardingStep | undefined
const listeners = new Set<() => void>()

const wasSeen = () => {
    try {
        return getItem(SEEN_KEY) !== null
    } catch {
        return false
    }
}

const getStep = () => {
    currentStep ??= wasSeen() ? "closed" : "button"
    return currentStep
}

const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

export const goToStep = (step: OnboardingStep) => {
    currentStep = step
    listeners.forEach((listener) => listener())
}

export const closeOnboarding = () => {
    goToStep("closed")
    try {
        setItem(SEEN_KEY, "true")
    } catch {
        return
    }
}

export const finishPractice = () => {
    if (currentStep === "practice") goToStep("done")
}

export const useOnboardingStep = () => useSyncExternalStore(subscribe, getStep)
