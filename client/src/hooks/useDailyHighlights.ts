import { DAILY_HIGHLIGHT_FLAG } from "@/config/features"
import { useFeatureFlagResult } from "posthog-js/react"

export type HighlightFile = { name: string; mimeType: string }
export type DailyHighlight = HighlightFile & { credit?: string }

const isHighlight = (item: Partial<DailyHighlight> | null | undefined): item is DailyHighlight =>
    typeof item?.name === "string" && typeof item.mimeType === "string"

const useDailyHighlights = (): DailyHighlight[] => {
    const payload = useFeatureFlagResult(DAILY_HIGHLIGHT_FLAG)?.payload
    const [today, yesterday] = Array.isArray(payload) ? (payload as Partial<DailyHighlight>[]) : []
    if (!isHighlight(today)) return []
    return isHighlight(yesterday) ? [today, yesterday] : [today]
}

export default useDailyHighlights
