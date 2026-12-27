import { DAILY_HIGHLIGHT_FLAG } from "@/config/features"
import { useFeatureFlagResult } from "posthog-js/react"

export type HighlightFile = { name: string; mimeType: string }
export type DailyHighlight = HighlightFile & { credit?: string }

const useDailyHighlights = () => {
    const payload = useFeatureFlagResult(DAILY_HIGHLIGHT_FLAG)?.payload
    return Array.isArray(payload) ? (payload as DailyHighlight[]).slice(0, 2) : []
}

export default useDailyHighlights
