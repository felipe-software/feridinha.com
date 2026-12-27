import { VideoView, type VideoPlayer } from "expo-video"
import { useState } from "react"
import type { Rect } from "@/photo/rect"

type Props = { player: VideoPlayer; frame: Rect }

const PhotoVideo = ({ player, frame: { x, y, width, height } }: Props) => {
    const [hasFrame, setHasFrame] = useState(false)
    return (
        <VideoView
            player={player}
            pointerEvents="none"
            surfaceType="textureView"
            nativeControls={false}
            contentFit="contain"
            onFirstFrameRender={() => setHasFrame(true)}
            style={{ position: "absolute", left: x, top: y, width, height, opacity: hasFrame ? 1 : 0 }}
        />
    )
}

export default PhotoVideo
