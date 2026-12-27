import { useEffect } from "react"
import { useHistory } from "@/history/store"
import type { Upload } from "@/history/types"
import { nextFrame } from "@/photo/nextFrame"
import { setPhotoCell } from "@/photo/openPhoto"
import type { FindCell } from "@/photo/rect"

export const useFollowedCell = (upload: Upload, findCell: FindCell, isPaused: boolean) => {
    const { history } = useHistory()

    useEffect(() => {
        if (isPaused) return
        let isLatest = true
        const follow = async () => {
            await nextFrame()
            const rect = await findCell(upload.name)
            if (isLatest) setPhotoCell(rect && { upload, rect })
        }
        follow()
        return () => {
            isLatest = false
        }
    }, [findCell, history, isPaused, upload])

    useEffect(() => () => setPhotoCell(undefined), [])
}
