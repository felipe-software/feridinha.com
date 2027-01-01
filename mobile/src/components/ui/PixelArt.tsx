import { Picture } from "app-media"
import { View } from "nitro-ui-renderer"
import { usePixelArtSize } from "@/hooks/usePixelArtSize"
import { colors } from "@/theme/colors"

type Props = { uri?: string | null; size: number }

const PixelArt = ({ uri, size }: Props) => {
    const side = usePixelArtSize(size)
    return (
        <View
            layout={{ width: side, height: side, overflow: "hidden" }}
            style={{ background: colors.surface, cornerRadius: 2 }}
        >
            {uri && <Picture isPixelArt uri={uri} layout={{ flex: 1 }} />}
        </View>
    )
}

export default PixelArt
