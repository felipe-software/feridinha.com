import { type RefObject, useEffect, useRef } from "react"

const HEIGHT = 48
const SETTLED_TIME = 1

type VideoBackdropProps = { videoRef: RefObject<HTMLVideoElement | null>; ratio: number; poster?: string }

const VideoBackdrop = ({ videoRef, ratio, poster }: VideoBackdropProps) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const video = videoRef.current
        if (!video) return
        const paint = () => {
            const canvas = canvasRef.current
            canvas?.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height)
        }
        const paintSettledFrame = () => {
            if (video.currentTime < SETTLED_TIME) return
            paint()
            video.removeEventListener("timeupdate", paintSettledFrame)
        }
        if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) paint()
        video.addEventListener("loadeddata", paint)
        video.addEventListener("timeupdate", paintSettledFrame)
        return () => {
            video.removeEventListener("loadeddata", paint)
            video.removeEventListener("timeupdate", paintSettledFrame)
        }
    }, [videoRef])

    return (
        <canvas
            className="preview"
            ref={canvasRef}
            width={Math.round(HEIGHT * ratio)}
            height={HEIGHT}
            style={poster ? { background: `url("${poster}") center / cover` } : undefined}
        />
    )
}

export default VideoBackdrop
