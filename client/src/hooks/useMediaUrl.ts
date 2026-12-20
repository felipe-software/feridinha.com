import { cdnUrl } from "@/utils"
import { useMemo } from "react"

const DIRECT_CDN_URL = process.env.NEXT_PUBLIC_CDN_URL || cdnUrl
const RECENT_UPLOAD_MS = 60_000

interface MediaUpload {
    name: string
    createdAt?: string
}

const useMediaUrl = ({ name, createdAt }: MediaUpload) =>
    useMemo(() => {
        const isOld =
            createdAt !== undefined &&
            Date.now() - new Date(createdAt).getTime() >= RECENT_UPLOAD_MS

        return `${isOld ? DIRECT_CDN_URL : cdnUrl}/${name}`
    }, [name, createdAt])

export default useMediaUrl
