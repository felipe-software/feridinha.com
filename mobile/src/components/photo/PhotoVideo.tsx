import { Image } from "expo-image"
import { VideoView, type VideoPlayer } from "expo-video"
import { View } from "react-native"
import { withUniwind } from "uniwind"
import { useVideoFrame } from "@/history/videoFrames"
import { keepMediaRatio } from "@/photo/mediaRatios"

const Video = withUniwind(VideoView)
const FILL = { position: "absolute", inset: 0 } as const

type Props = { name: string; player?: VideoPlayer; onDisplay: () => void }

const PhotoVideo = ({ name, player, onDisplay }: Props) => {
    const frame = useVideoFrame(name)
    return (
        <View pointerEvents="none" className="absolute inset-0">
            {frame && (
                <Image
                    source={frame.uri}
                    contentFit="contain"
                    onLoad={({ source }) => keepMediaRatio(name, source)}
                    onDisplay={onDisplay}
                    style={FILL}
                />
            )}
            {player && (
                <Video
                    player={player}
                    surfaceType="textureView"
                    nativeControls={false}
                    contentFit="contain"
                    onFirstFrameRender={onDisplay}
                    className="absolute inset-0"
                />
            )}
        </View>
    )
}

export default PhotoVideo
