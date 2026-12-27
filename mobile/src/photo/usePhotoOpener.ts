import { useCallback } from "react"
import { useRoutes } from "@/navigation/routes"
import { loadThumb } from "@/photo/loadThumb"
import { keepMediaRatio } from "@/photo/mediaRatios"
import { setOpenPhoto, setPhotoCell, type OpenPhoto } from "@/photo/openPhoto"

export const usePhotoOpener = () => {
    const navigation = useRoutes()
    return useCallback(
        async (photo: OpenPhoto) => {
            const upload = photo.uploads.find(({ name }) => name === photo.name)
            if (!upload) return
            const [rect, thumb] = await Promise.all([photo.findCell(photo.name), loadThumb(upload)])
            if (!navigation.isFocused()) return
            if (thumb) keepMediaRatio(upload.name, thumb)
            setOpenPhoto({ ...photo, thumb })
            setPhotoCell(rect && { upload, rect })
            navigation.navigate("Photo")
        },
        [navigation],
    )
}
