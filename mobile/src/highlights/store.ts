import { readJson } from "@/api/readJson"
import { sendJson } from "@/api/sendJson"
import { API_URL, SITE_URL } from "@/config"
import { getVisitorId, saveLike } from "@/highlights/likedHighlights"
import { parseHighlights } from "@/highlights/parseHighlights"
import type { HighlightDays } from "@/highlights/types"
import { createStore } from "@/store/createStore"

type HighlightsState = {
    days?: HighlightDays
    hasError: boolean
    likes?: Record<string, number>
}

const POSTHOG_KEY = "phc_9QmZ8PRJ88AYMb9FzCW98WFai7wAgapma8M8Q6OCxzq"

const store = createStore<HighlightsState>(() => ({ hasError: false }))

const requestDays = async () => {
    const response = await fetch(`${SITE_URL}/faro/flags/?v=2`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_key: POSTHOG_KEY, distinct_id: getVisitorId() }),
    })
    return parseHighlights(await readJson(response))
}

const requestLikes = async () => {
    const response = await fetch(`${API_URL}/highlight/likes`)
    const { data } = await readJson<{ data?: Record<string, number> }>(response)
    return data
}

export const refreshHighlights = async () => {
    const [newDays, likes] = await Promise.all([
        requestDays().catch(() => undefined),
        requestLikes().catch(() => undefined),
    ])
    const shown = store.get()
    const isSame = !newDays || JSON.stringify(newDays) === JSON.stringify(shown.days)
    store.set({ days: isSame ? shown.days : newDays, likes: likes ?? shown.likes, hasError: !newDays })
}

export const likeHighlight = (name: string, isLiked: boolean) => {
    saveLike(name, isLiked)
    const shown = store.get()
    if (shown.likes) {
        const total = Math.max(0, (shown.likes[name] ?? 0) + (isLiked ? 1 : -1))
        store.set({ ...shown, likes: { ...shown.likes, [name]: total } })
    }
    sendJson("POST", "highlight/like", { name, distinctId: getVisitorId(), isLiked }).catch(() => undefined)
}

export const useHighlights = store.useState
export const useLikes = (name: string) => store.useSelected(({ likes }) => likes && (likes[name] ?? 0))
