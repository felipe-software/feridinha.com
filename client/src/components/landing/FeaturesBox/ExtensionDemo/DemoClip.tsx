import { useEffect, useRef } from "react"

type DemoClipProps = { src: string; poster: string; isActive: boolean; isPlaying: boolean }

const DemoClip = ({ src, poster, isActive, isPlaying }: DemoClipProps) => {
    const videoRef = useRef<HTMLVideoElement>(null)

    useEffect(() => {
        if (isActive) videoRef.current!.currentTime = 0
    }, [isActive])

    useEffect(() => {
        const video = videoRef.current!
        if (!isActive || !isPlaying) return
        void video.play().catch(() => {})
        return () => video.pause()
    }, [isActive, isPlaying])

    return (
        <video
            ref={videoRef}
            src={src}
            poster={poster}
            preload={isActive ? "auto" : "none"}
            muted
            loop
            playsInline
            data-active={isActive}
        />
    )
}

export default DemoClip
