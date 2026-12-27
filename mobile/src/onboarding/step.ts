import { getItem, setItem } from "expo-secure-store"
import { getToken } from "@/auth/session"
import { createStore } from "@/store/createStore"

export type OnboardingStep = "button" | "list" | "practice" | "done" | "login" | "closed"

const SEEN_KEY = "onboardingSeen"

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

const currentStep = createStore(readSavedStep)

export const goToStep = (step: OnboardingStep) => currentStep.set(step)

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
    if (currentStep.get() === "login") closeOnboarding()
}

export const finishPractice = () => {
    if (currentStep.get() === "practice") goToStep("done")
}

export const useOnboardingStep = () => currentStep.useValue((step) => step)
