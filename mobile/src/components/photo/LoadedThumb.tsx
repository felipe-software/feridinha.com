import { Image, type ImageRef } from "expo-image"
import { useOpeningGate } from "@/photo/useOpeningGate"

const FILL = { position: "absolute", inset: 0 } as const

const LoadedThumb = ({ thumb }: { thumb: ImageRef }) => {
    const startOpening = useOpeningGate()
    return <Image source={thumb} contentFit="cover" onDisplay={startOpening} style={FILL} />
}

export default LoadedThumb
