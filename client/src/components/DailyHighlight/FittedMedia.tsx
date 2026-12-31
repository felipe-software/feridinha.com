import { Backdrop, Fitted, MIN_RATIO } from "@/components/DailyHighlight/styles"
import VideoBackdrop from "@/components/DailyHighlight/VideoBackdrop"
import { FilePreview } from "@/components/FilePreview"
import { getFileType } from "@/components/FilePreviewGrid"
import type { HighlightFile } from "@/hooks/useDailyHighlights"
import { useReducedMotion } from "motion/react"
import { type SyntheticEvent, useEffect, useRef, useState } from "react"

type FittedMediaProps = {
    file: HighlightFile
    isActive?: boolean
    hasControls?: boolean
}

const FittedMedia = ({ file, isActive = true, hasControls = false }: FittedMediaProps) => {
    const prefersReducedMotion = useReducedMotion()
    const videoRef = useRef<HTMLVideoElement>(null)
    const [ratio, setRatio] = useState(MIN_RATIO)
    const isNarrow = ratio < MIN_RATIO
    const isVideo = getFileType(file.mimeType) === "video"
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
                        <VideoBackdrop videoRef={videoRef} ratio={ratio} />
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
