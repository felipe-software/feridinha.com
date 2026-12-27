import type { PhotoDeck, Playback } from "app-media"
import { useEffect, useState } from "react"

const STOPPED: Playback = { isPlaying: false, isMuted: true, time: 0, duration: 0 }

export const usePlayback = (deck: PhotoDeck) => {
    const [playback, setPlayback] = useState(STOPPED)

    useEffect(() => {
        deck.onPlayback = setPlayback
        return () => {
            deck.onPlayback = undefined
        }
    }, [deck])

    return playback
}
