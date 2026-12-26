import { Image, StyleSheet } from "react-native"

type Props = { uri: string; onReady: (ratio?: number) => void }

const ImagePreview = ({ uri, onReady }: Props) => (
    <Image
        source={{ uri }}
        fadeDuration={0}
        resizeMode="cover"
        onLoad={({ nativeEvent: { source } }) => onReady(source.width / source.height)}
        onError={() => onReady()}
        style={StyleSheet.absoluteFill}
    />
)

export default ImagePreview
