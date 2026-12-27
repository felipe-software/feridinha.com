import { Image, type ImageSource } from "expo-image"
import { keepMediaRatio } from "@/photo/mediaRatios"

const FILL = { position: "absolute", inset: 0 } as const
const FADE = { duration: 150, skipOnCacheHit: "memory" } as const

type Props = {
    name: string
    source: ImageSource
    onError: () => void
}

const ThumbImage = ({ name, source, onError }: Props) => (
    <Image
        source={source}
        recyclingKey={name}
        autoplay={false}
        cachePolicy="memory-disk"
        contentFit="cover"
        transition={FADE}
        onLoad={({ source: { width, height } }) => keepMediaRatio(name, { width, height })}
        onError={onError}
        style={FILL}
    />
)

export default ThumbImage
