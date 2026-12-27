import { Image } from "expo-image"
import { View } from "react-native"
import Glyph from "@/components/Glyph"
import { glyphs } from "@/icons/glyphs"

const FILL = { position: "absolute", inset: 0 } as const

const Avatar = ({ image }: { image?: string }) => (
    <View className="size-14 items-center justify-center overflow-hidden rounded-full bg-surface">
        <Glyph shape={glyphs.person} size={22} />
        {image && <Image source={image} contentFit="cover" style={FILL} />}
    </View>
)

export default Avatar
