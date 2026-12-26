import { useEvent } from "expo"
import { useVideoPlayer, VideoView } from "expo-video"
import { useEffect, useState } from "react"
import { withUniwind } from "uniwind"

const Video = withUniwind(VideoView)

type Props = { uri: string; onReady: (ratio?: number) => void }

const VideoPreview = ({ uri, onReady }: Props) => {
    const [hasFrame, setHasFrame] = useState(false)
    const player = useVideoPlayer(uri, (player) => {
        player.loop = true
        player.muted = true
        player.audioMixingMode = "mixWithOthers"
        player.play()
    })
    const source = useEvent(player, "sourceLoad") ?? player
    const size = source.availableVideoTracks[0]?.size
    const ratio = size ? size.width / size.height : 0

    useEffect(() => {
        if (hasFrame && ratio) onReady(ratio)
    }, [hasFrame, ratio, onReady])

    return (
        <Video
            player={player}
            surfaceType="textureView"
            nativeControls={false}
            contentFit="cover"
            onFirstFrameRender={() => setHasFrame(true)}
            className="absolute inset-0"
        />
    )
}

export default VideoPreview
