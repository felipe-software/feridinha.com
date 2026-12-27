import { getItem, setItem } from "expo-secure-store"
import { useSyncExternalStore } from "react"
import { getToken } from "@/auth/session"

export type OnboardingStep = "button" | "list" | "practice" | "done" | "login" | "closed"

const SEEN_KEY = "onboardingSeen"

let currentStep: OnboardingStep | undefined
const listeners = new Set<() => void>()

const readSavedStep = (): OnboardingStep => {
    try {
        const seen = getItem(SEEN_KEY)
        if (seen === "login") return "login"
        return seen ? "closed" : "button"
    } catch {
        return "button"
    }
}

const saveSeen = (seen: "login" | "true") => {
    try {
        setItem(SEEN_KEY, seen)
    } catch {
        return
    }
}

const getStep = () => {
    currentStep ??= readSavedStep()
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
    saveSeen("true")
}

export const finishLesson = async () => {
    if (await getToken()) return closeOnboarding()
    goToStep("login")
    saveSeen("login")
}

export const leaveLogin = () => {
    const isFromHome = readSavedStep() === "closed"
    if (isFromHome) goToStep("closed")
    return isFromHome
}

export const finishLogin = () => {
    if (getStep() === "login") closeOnboarding()
}

export const finishPractice = () => {
    if (currentStep === "practice") goToStep("done")
}

export const useOnboardingStep = () => useSyncExternalStore(subscribe, getStep)
