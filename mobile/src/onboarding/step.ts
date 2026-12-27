import { Documents, Vault } from "app-device"
import { hasToken } from "@/auth/session"
import { createStore } from "@/store/createStore"

export type OnboardingStep = "intro" | "button" | "list" | "practice" | "done" | "login" | "closed"

type SavedStep = "login" | "closed"

const SEEN_FILE = "onboarding"
const PRACTICE_FILE = "practice"
const LEGACY_SEEN_KEY = "onboardingSeen"

const readLegacyStep = (): SavedStep | undefined => {
    const seen = Vault.read(LEGACY_SEEN_KEY)
    if (!seen) return undefined
    return seen === "login" ? "login" : "closed"
}

const readSavedStep = () => {
    const saved = Documents.read(SEEN_FILE) ?? readLegacyStep()
    return saved === "login" || saved === "closed" ? saved : undefined
}

let savedStep: SavedStep | undefined

const step = createStore<OnboardingStep>(() => {
    savedStep = readSavedStep()
    return savedStep ?? "intro"
})

const save = (next: SavedStep) => {
    savedStep = next
    Documents.write(SEEN_FILE, next)
}

export const goToStep = step.set

export const closeOnboarding = () => {
    step.set("closed")
    save("closed")
}

export const finishLesson = () => {
    if (hasToken()) return closeOnboarding()
    step.set("login")
    save("login")
}

export const canLeaveLogin = () => savedStep === "closed"

export const finishLogin = () => {
    if (step.get() === "login") closeOnboarding()
}

export const markPracticed = () => Documents.write(PRACTICE_FILE, "done")

export const receivePractice = () => {
    const hasPracticed = Documents.remove(PRACTICE_FILE)
    if (hasPracticed && step.get() === "practice") step.set("done")
}

export const useOnboardingStep = step.useState
