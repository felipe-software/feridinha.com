import { useVideoPlayer } from "expo-video"
import { useState } from "react"
import { getUploadSource } from "@/history/localFiles"

const TIME_INTERVAL = 0.25

export const usePhotoPlayer = (videoName?: string) => {
    const [isMuted, setIsMuted] = useState(true)
    const player = useVideoPlayer(videoName ? getUploadSource(videoName) : null, (player) => {
        player.loop = true
        player.muted = isMuted
        player.timeUpdateEventInterval = TIME_INTERVAL
        player.play()
    })

    const toggleMuted = () => {
        player.muted = !isMuted
        setIsMuted(!isMuted)
    }

    return { player, isMuted, toggleMuted }
}
