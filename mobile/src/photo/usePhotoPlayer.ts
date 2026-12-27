import { createVideoPlayer, type VideoPlayer } from "expo-video"
import { useEffect, useState } from "react"
import { getUploadSource } from "@/history/localFiles"

const TIME_INTERVAL = 0.25

export const usePhotoPlayer = (videoName?: string) => {
    const [isMuted, setIsMuted] = useState(true)
    const [playing, setPlaying] = useState<{ name: string; player: VideoPlayer }>()
    const player = playing?.name === videoName ? playing?.player : undefined

    useEffect(() => {
        if (!videoName) return
        const next = createVideoPlayer(getUploadSource(videoName))
        next.loop = true
        next.muted = isMuted
        next.timeUpdateEventInterval = TIME_INTERVAL
        next.play()
        setPlaying({ name: videoName, player: next })
        return () => {
            setPlaying(undefined)
            queueMicrotask(() => next.release())
        }
    }, [videoName])

    const toggleMuted = () => {
        if (player) player.muted = !isMuted
        setIsMuted(!isMuted)
    }

    return { player, isMuted, toggleMuted }
}
