import apiService, { type HighlightLikes } from "@/services/api"
import { useQuery, useQueryClient } from "@tanstack/react-query"

const QUERY_KEY = ["highlight-likes"]

export const useHighlightLikes = (name: string) => {
    const queryClient = useQueryClient()
    const { data } = useQuery({
        queryKey: QUERY_KEY,
        queryFn: async (): Promise<HighlightLikes> => {
            const response = await apiService.fetchHighlightLikes()
            if (!response.success || !response.data) throw new Error("Could not load the likes")
            return response.data
        },
        retry: false,
    })

    const addLikes = (amount: number) =>
        queryClient.setQueryData<HighlightLikes>(
            QUERY_KEY,
            (likes) => likes && { ...likes, [name]: Math.max(0, (likes[name] ?? 0) + amount) },
        )

    return { likes: data && (data[name] ?? 0), addLikes }
}
