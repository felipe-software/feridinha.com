import { Backdrop, Fitted, MIN_RATIO } from "@/components/DailyHighlight/styles"
import { FilePreview } from "@/components/FilePreview"
import type { HighlightFile } from "@/hooks/useDailyHighlights"
import { useReducedMotion } from "motion/react"
import { type SyntheticEvent, useEffect, useRef, useState } from "react"

const BACKDROP_TIME = 1

type FittedMediaProps = {
    file: HighlightFile
    isActive?: boolean
    hasControls?: boolean
    onRatio?: (ratio: number) => void
}

export const showBackdropFrame = ({ currentTarget }: SyntheticEvent<HTMLVideoElement>) => {
    currentTarget.currentTime = BACKDROP_TIME
}

const FittedMedia = ({ file, isActive = true, hasControls = false, onRatio }: FittedMediaProps) => {
    const prefersReducedMotion = useReducedMotion()
    const videoRef = useRef<HTMLVideoElement>(null)
    const [ratio, setRatio] = useState(MIN_RATIO)
    const isNarrow = ratio < MIN_RATIO
    const shouldPlay = isActive && !prefersReducedMotion

    useEffect(() => {
        const video = videoRef.current
        if (!video) return
        if (shouldPlay) video.play().catch(() => undefined)
        else video.pause()
    }, [shouldPlay])

    const updateRatio = (width: number, height: number) => {
        setRatio(width / height)
        onRatio?.(width / height)
    }

    const handleImageLoad = ({ target }: SyntheticEvent) => {
        if (target instanceof HTMLImageElement) updateRatio(target.naturalWidth, target.naturalHeight)
    }

    return (
        <Fitted $isNarrow={isNarrow} onLoadCapture={handleImageLoad}>
            {isNarrow && (
                <Backdrop aria-hidden="true">
                    <FilePreview
                        upload={file}
                        videoProps={{ controls: false, muted: true, onLoadedMetadata: showBackdropFrame }}
                        shouldHideData
                    />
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
                        updateRatio(currentTarget.videoWidth, currentTarget.videoHeight),
                }}
                shouldHideData
            />
        </Fitted>
    )
}

export default FittedMedia
