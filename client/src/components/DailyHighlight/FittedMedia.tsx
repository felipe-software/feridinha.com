import { Backdrop, Fitted, MIN_RATIO } from "@/components/DailyHighlight/styles"
import VideoBackdrop from "@/components/DailyHighlight/VideoBackdrop"
import { FilePreview } from "@/components/FilePreview"
import { getFileType } from "@/components/FilePreviewGrid"
import type { HighlightFile } from "@/hooks/useDailyHighlights"
import useSite from "@/hooks/useSite"
import { useReducedMotion } from "motion/react"
import { type SyntheticEvent, useEffect, useRef, useState } from "react"

const VIDEO_FRAME = "cdn-cgi/media/mode=frame,time=0s,width=720,height=720,fit=scale-down"

type FittedMediaProps = {
    file: HighlightFile
    isActive?: boolean
    hasControls?: boolean
    hasPoster?: boolean
}

const FittedMedia = ({ file, isActive = true, hasControls = false, hasPoster = false }: FittedMediaProps) => {
    const { assetsUrl } = useSite()
    const prefersReducedMotion = useReducedMotion()
    const videoRef = useRef<HTMLVideoElement>(null)
    const [ratio, setRatio] = useState(MIN_RATIO)
    const isNarrow = ratio < MIN_RATIO
    const isVideo = getFileType(file.mimeType) === "video"
    const poster = isVideo && hasPoster ? `${assetsUrl}/${VIDEO_FRAME}/${assetsUrl}/${file.name}` : undefined
    const shouldPlay = isActive && !prefersReducedMotion

    useEffect(() => {
        const video = videoRef.current
        if (!video) return
        if (shouldPlay) video.play().catch(() => undefined)
        else video.pause()
    }, [shouldPlay])

    const handleImageLoad = ({ target }: SyntheticEvent) => {
        if (target instanceof HTMLImageElement) setRatio(target.naturalWidth / target.naturalHeight)
    }

    return (
        <Fitted $isNarrow={isNarrow} onLoadCapture={handleImageLoad}>
            {isNarrow && (
                <Backdrop aria-hidden="true">
                    {isVideo ? (
                        <VideoBackdrop videoRef={videoRef} ratio={ratio} poster={poster} />
                    ) : (
                        <FilePreview upload={file} shouldHideData />
                    )}
                </Backdrop>
            )}
            <FilePreview
                upload={file}
                autoplay={shouldPlay}
                videoProps={{
                    ref: videoRef,
                    poster,
                    controls: hasControls,
                    muted: true,
                    loop: true,
                    playsInline: true,
                    onLoadedMetadata: ({ currentTarget }) =>
                        setRatio(currentTarget.videoWidth / currentTarget.videoHeight),
                }}
                shouldHideData
            />
        </Fitted>
    )
}

export default FittedMedia
