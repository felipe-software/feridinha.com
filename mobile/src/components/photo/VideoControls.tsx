import { useEvent } from "expo"
import type { VideoPlayer } from "expo-video"
import { Text } from "react-native"
import Animated from "react-native-reanimated"
import GlyphButton from "@/components/GlyphButton"
import SeekBar from "@/components/photo/SeekBar"
import { formatDuration } from "@/history/formatDuration"
import { messages } from "@/i18n"
import { glyphs } from "@/icons/glyphs"
import { CONTROLS_HEIGHT } from "@/photo/photoFrame"

const FADE_IN = {
    animationName: { from: { opacity: 0 } },
    animationDuration: 150,
    animationTimingFunction: "ease-out",
} as const

const toMs = (seconds: number) => seconds * 1000

type Props = { player: VideoPlayer; isMuted: boolean; onToggleMuted: () => void }

const VideoControls = ({ player, isMuted, onToggleMuted }: Props) => {
    const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing })
    const { currentTime } = useEvent(player, "timeUpdate", {
        currentTime: 0,
        currentLiveTimestamp: null,
        currentOffsetFromLive: null,
        bufferedPosition: 0,
    })
    const duration = Math.max(0, player.duration || 0)

    const togglePlaying = () => (isPlaying ? player.pause() : player.play())
    const seek = (progress: number) => {
        player.currentTime = progress * duration
    }

    return (
        <Animated.View className="flex-row items-center px-1" style={[{ height: CONTROLS_HEIGHT }, FADE_IN]}>
            <GlyphButton
                shape={isPlaying ? glyphs.pause : glyphs.play}
                label={isPlaying ? messages.pause : messages.play}
                onPress={togglePlaying}
            />
            <Text allowFontScaling={false} className="w-11 font-sans text-xs font-bold text-foreground">
                {formatDuration(toMs(currentTime))}
            </Text>
            <SeekBar progress={duration ? currentTime / duration : 0} onSeek={seek} />
            <Text allowFontScaling={false} className="w-11 text-right font-sans text-xs font-bold text-foreground">
                {formatDuration(toMs(duration))}
            </Text>
            <GlyphButton
                shape={isMuted ? glyphs.muted : glyphs.sound}
                label={isMuted ? messages.unmute : messages.mute}
                onPress={onToggleMuted}
            />
        </Animated.View>
    )
}

export default VideoControls
