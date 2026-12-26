import { useDocumentData, useIsLoggedIn } from "@/hooks/useSession"
import apiService, { type Album } from "@/services/api"
import { keepPreviousData, useQuery } from "@tanstack/react-query"

export const ALBUM_QUERY_KEY = "album"

export const useAlbumQuery = (albumId?: string, initialAlbum?: Album) => {
    const isLoggedIn = useIsLoggedIn()
    const initialData = useDocumentData(initialAlbum)

    return useQuery({
        queryKey: [ALBUM_QUERY_KEY, albumId, isLoggedIn],
        queryFn: async () => {
            const response = await apiService.fetchAlbum(albumId!)
            if (response.success) {
                return response.data
            }
        },
        enabled: Boolean(albumId),
        initialData,
        placeholderData: keepPreviousData,
    })
}
