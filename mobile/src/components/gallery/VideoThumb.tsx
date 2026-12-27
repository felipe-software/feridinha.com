import { useRecyclingState } from "@shopify/flash-list"
import FileThumb from "@/components/gallery/FileThumb"
import ThumbImage from "@/components/gallery/ThumbImage"
import VideoDuration from "@/components/gallery/VideoDuration"
import { getLocalFile } from "@/history/localFiles"
import { useHistory } from "@/history/store"
import { getVideoThumb } from "@/history/thumbSource"
import { useVideoFrame } from "@/history/videoFrames"

type Props = { name: string; hasDuration?: boolean }

const VideoThumb = ({ name, hasDuration }: Props) => {
    const { history } = useHistory()
    const [hasError, setHasError] = useRecyclingState(false, [name, history])
    const usesFrame = hasError || !!getLocalFile(name)
    const frame = useVideoFrame(name, usesFrame || !!hasDuration)
    if (usesFrame && frame === null) return <FileThumb name={name} />

    const frameSource = frame ? { uri: frame.uri } : undefined
    const source = usesFrame ? frameSource : getVideoThumb(name)
    return (
        <>
            {source && (
                <ThumbImage name={name} source={source} onError={() => setHasError(true)} />
            )}
            {hasDuration && frame && <VideoDuration duration={frame.duration} />}
        </>
    )
}

export default VideoThumb
