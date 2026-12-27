import { Text, View } from "react-native"
import Glyph from "@/components/Glyph"
import { formatDuration } from "@/history/formatDuration"
import { glyphs } from "@/icons/glyphs"

const VideoDuration = ({ duration }: { duration: number }) => (
    <View className="absolute inset-x-0 bottom-0 h-10 flex-row items-end justify-end bg-linear-to-t from-base-dark/70 to-base-dark/0 px-1.5 pb-1">
        <Glyph shape={glyphs.play} size={16} />
        <Text allowFontScaling={false} className="font-sans text-xs leading-4 font-bold text-foreground">
            {formatDuration(duration)}
        </Text>
    </View>
)

export default VideoDuration
