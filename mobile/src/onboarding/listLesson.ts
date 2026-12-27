import { messages } from "@/i18n"

export type HandSpot = "rowEnd" | "rowStart" | "moreButton" | "feridinha"

export type ListFrame = {
    duration: number
    title: string
    hand: HandSpot
    sheet?: "list" | "grid"
    isHandHidden?: boolean
    isPressed?: boolean
    isRowAtEnd?: boolean
}

const { onboardingDragRow, onboardingMore, onboardingFindApp } = messages

export const listFrames: ListFrame[] = [
    { duration: 600, title: onboardingDragRow, sheet: "list", hand: "rowEnd", isHandHidden: true },
    { duration: 750, title: onboardingDragRow, sheet: "list", hand: "rowEnd" },
    { duration: 150, title: onboardingDragRow, sheet: "list", hand: "rowEnd", isPressed: true },
    { duration: 1000, title: onboardingDragRow, sheet: "list", hand: "rowStart", isPressed: true, isRowAtEnd: true },
    { duration: 800, title: onboardingMore, sheet: "list", hand: "rowStart", isRowAtEnd: true },
    { duration: 620, title: onboardingMore, sheet: "list", hand: "moreButton", isRowAtEnd: true },
    { duration: 520, title: onboardingMore, sheet: "list", hand: "moreButton", isPressed: true, isRowAtEnd: true },
    { duration: 1100, title: onboardingFindApp, sheet: "grid", hand: "feridinha", isHandHidden: true },
    { duration: 620, title: onboardingFindApp, sheet: "grid", hand: "feridinha" },
    { duration: 800, title: onboardingFindApp, sheet: "grid", hand: "feridinha", isPressed: true },
    { duration: 700, title: onboardingFindApp, hand: "feridinha", isHandHidden: true },
]
