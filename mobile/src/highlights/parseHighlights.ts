import type { Highlight, HighlightDays } from "@/highlights/types"

type Day = Partial<Highlight> & { extras?: unknown }
type FlagsResponse = { flags: Record<string, { metadata?: { payload?: string } } | undefined> }

const isHighlight = <Item extends Partial<Highlight>>(item?: Item | null): item is Item & Highlight =>
    typeof item?.name === "string" && typeof item.mimeType === "string"

const getFiles = (day?: Day | null) => {
    if (!isHighlight(day)) return []
    const extras: Highlight[] = Array.isArray(day.extras) ? day.extras.filter(isHighlight) : []
    return [day, ...extras]
}

export const parseHighlights = ({ flags }: FlagsResponse): HighlightDays => {
    const payload = flags["daily-highlight"]?.metadata?.payload
    const days: unknown = payload ? JSON.parse(payload) : undefined
    const [today, yesterday]: Day[] = Array.isArray(days) ? days : []
    return { today: getFiles(today), yesterday: getFiles(yesterday) }
}
