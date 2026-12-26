import { useEffect, useRef } from "react"

type DemoClipProps = { name: string; isActive: boolean; isPlaying: boolean }

const DemoClip = ({ name, isActive, isPlaying }: DemoClipProps) => {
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
            src={`/extension/${name}.mp4`}
            poster={`/extension/${name}.webp`}
            preload="auto"
            muted
            loop
            playsInline
            data-active={isActive}
        />
    )
}

export default DemoClip
