import { languageTag, messages } from "@/i18n"

const DAYS_WITH_WEEKDAY = 7
const DAY_MS = 86_400_000

const createFormatter = (options: Intl.DateTimeFormatOptions) => {
    let formatter: Intl.DateTimeFormat | undefined
    return (date: Date) => {
        formatter ??= new Intl.DateTimeFormat(languageTag, options)
        return formatter.format(date)
    }
}

const formatWeekday = createFormatter({ weekday: "long" })
const formatDate = createFormatter({ day: "numeric", month: "long" })
const formatFullDate = createFormatter({ day: "numeric", month: "long", year: "numeric" })

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

const getMidnight = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

export const getToday = () => getMidnight(new Date())

export const getDay = (createdAt: string) => getMidnight(new Date(createdAt))

export const getDayLabel = (day: number, today = getToday()) => {
    const date = new Date(day)
    const daysAgo = Math.round((today - day) / DAY_MS)
    if (daysAgo <= 0) return messages.today
    if (daysAgo === 1) return messages.yesterday
    if (daysAgo < DAYS_WITH_WEEKDAY) return capitalize(formatWeekday(date))
    const isThisYear = date.getFullYear() === new Date(today).getFullYear()
    return isThisYear ? formatDate(date) : formatFullDate(date)
}
