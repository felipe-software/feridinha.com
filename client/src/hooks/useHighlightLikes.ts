import { POSTHOG_PROXY_PATH } from "@/config/posthog"
import { useQuery, useQueryClient } from "@tanstack/react-query"

const QUERY_KEY = ["highlight-likes"]

type Likes = Record<string, number>

export const useHighlightLikes = (name: string) => {
    const queryClient = useQueryClient()
    const { data } = useQuery({
        queryKey: QUERY_KEY,
        queryFn: async (): Promise<Likes> => {
            const response = await fetch(`${POSTHOG_PROXY_PATH}/likes`)
            if (!response.ok) throw new Error("Could not load the likes")
            return response.json()
        },
        retry: false,
    })

    const addLikes = (amount: number) =>
        queryClient.setQueryData<Likes>(
            QUERY_KEY,
            (likes) => likes && { ...likes, [name]: Math.max(0, (likes[name] ?? 0) + amount) },
        )

    return { likes: data && (data[name] ?? 0), addLikes }
}
