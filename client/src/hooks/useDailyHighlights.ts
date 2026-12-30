import { DAILY_HIGHLIGHT_FLAG } from "@/config/features"
import useSite from "@/hooks/useSite"
import { useFeatureFlagResult } from "posthog-js/react"

export type HighlightFile = { name: string; mimeType: string }
export type DailyHighlight = HighlightFile & { credit?: string }
type DailyHighlightPayload = Partial<DailyHighlight> & { extras?: unknown }

const isHighlight = <T extends Partial<DailyHighlight>>(item: T | null | undefined): item is T & DailyHighlight =>
    typeof item?.name === "string" && typeof item.mimeType === "string"

const getDayFiles = (day: DailyHighlightPayload | null | undefined): DailyHighlight[] => {
    if (!isHighlight(day)) return []
    const extras = Array.isArray(day.extras) ? day.extras.filter(isHighlight) : []
    return [day, ...extras]
}

const useDailyHighlights = (): DailyHighlight[][] => {
    const { hasCommunityHighlight } = useSite()
    const payload = useFeatureFlagResult(DAILY_HIGHLIGHT_FLAG)?.payload
    const [today, yesterday] = Array.isArray(payload) ? (payload as DailyHighlightPayload[]) : []
    const todayFiles = getDayFiles(today)
    const yesterdayFiles = getDayFiles(yesterday)
    if (!hasCommunityHighlight || todayFiles.length === 0) return []
    return yesterdayFiles.length > 0 ? [todayFiles, yesterdayFiles] : [todayFiles]
}

export default useDailyHighlights
