import { View } from "nitro-ui-renderer"
import { useSeekGesture } from "@/photo/useSeekGesture"
import { colors } from "@/theme/colors"

type Props = { progress: number; onSeek: (progress: number) => void }

const SeekBar = ({ progress, onSeek }: Props) => {
    const { gesture, dragged } = useSeekGesture(onSeek)
    const shown = Math.min(1, dragged ?? progress)
    return (
        <View gestureRecognizers={[gesture]} layout={{ flex: 1, height: 40, justifyContent: "center" }}>
            <View layout={{ height: 4, overflow: "hidden" }} style={{ background: colors.listGlyph, cornerRadius: 2 }}>
                <View layout={{ width: `${shown * 100}%`, height: "100%" }} style={{ background: colors.foreground }} />
            </View>
        </View>
    )
}

export default SeekBar
