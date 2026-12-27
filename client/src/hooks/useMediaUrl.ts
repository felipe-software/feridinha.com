import { cdnUrl } from "@/utils"
import { useMemo } from "react"

const DIRECT_CDN_URL = process.env.NEXT_PUBLIC_CDN_URL || cdnUrl
const RECENT_UPLOAD_MS = 60_000

interface MediaUpload {
    name: string
    createdAt?: string
    storage?: "DEFAULT" | "LARGE"
}

const useMediaUrl = ({ name, createdAt, storage }: MediaUpload) =>
    useMemo(() => {
        const isOld =
            createdAt !== undefined &&
            Date.now() - new Date(createdAt).getTime() >= RECENT_UPLOAD_MS

        const canSkipRedirect = isOld && storage !== "LARGE"

        return `${canSkipRedirect ? DIRECT_CDN_URL : cdnUrl}/${name}`
    }, [name, createdAt, storage])

export default useMediaUrl
