import { VideoView, type VideoPlayer } from "expo-video"
import { useState } from "react"
import { View } from "react-native"
import { withUniwind } from "uniwind"

const Video = withUniwind(VideoView)

type Props = { player: VideoPlayer }

const PhotoVideo = ({ player }: Props) => {
    const [hasFrame, setHasFrame] = useState(false)
    return (
        <View pointerEvents="none" className="absolute inset-0" style={{ opacity: hasFrame ? 1 : 0 }}>
            <Video
                player={player}
                surfaceType="textureView"
                nativeControls={false}
                contentFit="contain"
                onFirstFrameRender={() => setHasFrame(true)}
                className="absolute inset-0"
            />
        </View>
    )
}

export default PhotoVideo
