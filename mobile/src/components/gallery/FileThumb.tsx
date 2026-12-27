import { Text, View } from "react-native"
import Glyph from "@/components/Glyph"
import { glyphs } from "@/icons/glyphs"

const FileThumb = ({ name }: { name: string }) => (
    <View className="absolute inset-0 items-center justify-center gap-1 bg-surface">
        <Glyph shape={glyphs.file} size={28} />
        <Text allowFontScaling={false} numberOfLines={1} className="font-sans text-xs font-bold text-foreground">
            {name.split(".").at(-1)?.toUpperCase()}
        </Text>
    </View>
)

export default FileThumb
