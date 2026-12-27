import { Text, View } from "react-native"
import Glyph from "@/components/Glyph"
import { glyphs } from "@/icons/glyphs"

const PhotoFile = ({ name }: { name: string }) => (
    <View className="absolute inset-0 items-center justify-center gap-3 px-8">
        <Glyph shape={glyphs.file} size={72} />
        <Text
            maxFontSizeMultiplier={1.3}
            numberOfLines={2}
            className="text-center font-sans text-base font-bold text-foreground"
        >
            {name}
        </Text>
    </View>
)

export default PhotoFile
