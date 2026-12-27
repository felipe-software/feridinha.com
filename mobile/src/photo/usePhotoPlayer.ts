import { useReleasingSharedObject } from "expo"
import { createVideoPlayer } from "expo-video"
import { useState } from "react"
import { getUploadSource } from "@/history/localFiles"

const TIME_INTERVAL = 0.25

export const usePhotoPlayer = (videoName?: string) => {
    const [isMuted, setIsMuted] = useState(true)
    const player = useReleasingSharedObject(() => {
        const next = createVideoPlayer(videoName ? getUploadSource(videoName) : null)
        next.loop = true
        next.muted = isMuted
        next.timeUpdateEventInterval = TIME_INTERVAL
        next.play()
        return next
    }, [videoName])

    const toggleMuted = () => {
        player.muted = !isMuted
        setIsMuted(!isMuted)
    }

    return { player, isMuted, toggleMuted }
}
