import { useDocumentData, useIsLoggedIn } from "@/hooks/useSession"
import apiService, { type Album } from "@/services/api"
import { useQuery } from "@tanstack/react-query"

export const useMyAlbumsQuery = (initialAlbums?: Album[]) => {
    const isLoggedIn = useIsLoggedIn()
    const initialData = useDocumentData(initialAlbums)

    return useQuery({
        queryKey: ["my-albums"],
        queryFn: async () => {
            const response = await apiService.fetchMyAlbums()
            if (response.success) {
                return response.data
            }
        },
        enabled: isLoggedIn,
        initialData,
    })
}
