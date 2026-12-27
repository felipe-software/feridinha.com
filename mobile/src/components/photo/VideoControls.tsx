import type { PhotoDeck } from "app-media"
import { View } from "nitro-ui-renderer"
import PlayTime from "@/components/photo/PlayTime"
import SeekBar from "@/components/photo/SeekBar"
import GlyphButton from "@/components/ui/GlyphButton"
import { useMotion } from "@/hooks/useMotion"
import { messages } from "@/i18n"
import mutedIcon from "@/icons/solar/volume-cross-linear.svg"
import pauseIcon from "@/icons/solar/pause-bold.svg"
import playIcon from "@/icons/solar/play-bold.svg"
import soundIcon from "@/icons/solar/volume-loud-linear.svg"
import { usePlayback } from "@/photo/usePlayback"
import { EASE } from "@/theme/motion"

const FADE = { duration: 150, curve: EASE.out }

const VideoControls = ({ deck }: { deck: PhotoDeck }) => {
    const { isPlaying, isMuted, time, duration } = usePlayback(deck)
    const view = useMotion({ opacity: 1 }, FADE, { start: { opacity: 0 } })

    return (
        <View ref={view} layout={{ height: 40, flexDirection: "row", alignItems: "center", paddingHorizontal: 4 }}>
            <GlyphButton
                icon={isPlaying ? pauseIcon : playIcon}
                label={isPlaying ? messages.pause : messages.play}
                onPress={() => deck.togglePlaying()}
            />
            <PlayTime time={time} />
            <SeekBar progress={duration ? time / duration : 0} onSeek={(progress) => deck.seek(progress)} />
            <PlayTime isEnd time={duration} />
            <GlyphButton
                icon={isMuted ? mutedIcon : soundIcon}
                label={isMuted ? messages.unmute : messages.mute}
                onPress={() => deck.toggleMuted()}
            />
        </View>
    )
}

export default VideoControls
