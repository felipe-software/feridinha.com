import { languageTag, messages } from "@/i18n"

const DAYS_WITH_WEEKDAY = 7
const DAY_MS = 86_400_000

const getMidnight = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export const getDayKey = (createdAt: string) => getMidnight(new Date(createdAt)).getTime()

export const getDayLabel = (dayKey: number) => {
    const today = getMidnight(new Date())
    const day = new Date(dayKey)
    const daysAgo = Math.round((today.getTime() - dayKey) / DAY_MS)
    if (daysAgo <= 0) return messages.today
    if (daysAgo === 1) return messages.yesterday
    if (daysAgo < DAYS_WITH_WEEKDAY) return capitalize(day.toLocaleDateString(languageTag, { weekday: "long" }))

    const isThisYear = day.getFullYear() === today.getFullYear()
    const year = isThisYear ? undefined : "numeric"
    return day.toLocaleDateString(languageTag, { day: "numeric", month: "long", year })
}
