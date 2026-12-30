import useSite from "@/hooks/useSite"
import { useMemo } from "react"

const RECENT_UPLOAD_MS = 60_000

interface MediaUpload {
    name: string
    createdAt?: string
}

const useMediaUrl = ({ name, createdAt }: MediaUpload) => {
    const { cdnUrl, filesUrl } = useSite()

    return useMemo(() => {
        const isOld =
            createdAt !== undefined &&
            Date.now() - new Date(createdAt).getTime() >= RECENT_UPLOAD_MS

        return `${isOld ? cdnUrl : filesUrl}/${name}`
    }, [name, createdAt, cdnUrl, filesUrl])
}

export default useMediaUrl
