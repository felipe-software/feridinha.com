import { useDocumentData, useIsLoggedIn } from "@/hooks/useSession"
import apiService, { type HomeReviews } from "@/services/api"
import { keepPreviousData, useQuery } from "@tanstack/react-query"

export const HOME_REVIEWS_QUERY_KEY = ["homeReviews"] as const

export const useHomeReviews = (initialReviews?: HomeReviews) => {
    const isLoggedIn = useIsLoggedIn()
    const initialData = useDocumentData(initialReviews)

    return useQuery({
        queryKey: [...HOME_REVIEWS_QUERY_KEY, isLoggedIn],
        queryFn: async () => {
            const response = await apiService.fetchReviews()
            if (!response.success) throw new Error(response.error)
            return response.data!
        },
        initialData,
        placeholderData: keepPreviousData,
        retry: false,
    })
}
