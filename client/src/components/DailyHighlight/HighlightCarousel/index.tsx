import FittedMedia, { showBackdropFrame } from "@/components/DailyHighlight/FittedMedia"
import {
    Arrow,
    CarouselPhoto,
    PeekButton,
    Slide,
    Thumbnails,
    Track,
} from "@/components/DailyHighlight/HighlightCarousel/styles"
import { FilePreview } from "@/components/FilePreview"
import type { DailyHighlight } from "@/hooks/useDailyHighlights"
import { useTranslations } from "next-intl"
import { type CSSProperties, useRef } from "react"
import { LuChevronLeft, LuChevronRight } from "react-icons/lu"

type HighlightCarouselProps = {
    files: DailyHighlight[]
    position: number
    isOpen: boolean
    onPositionChange: (position: number) => void
    onRatio: (ratio: number) => void
}

const getClamped = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const getOffset = (distance: number) => getClamped(distance, -1, 1)

const HighlightCarousel = ({ files, position, isOpen, onPositionChange, onRatio }: HighlightCarouselProps) => {
    const t = useTranslations("DailyHighlight")
    const trackRef = useRef<HTMLDivElement>(null)
    const lastPosition = files.length - 1

    const handleScroll = () => {
        const track = trackRef.current
        if (!track) return
        const scrollRange = track.scrollWidth - track.clientWidth
        if (scrollRange <= 0) return
        const progress = (track.scrollLeft / scrollRange) * lastPosition
        Array.from(track.children).forEach((slide, index) => {
            if (slide instanceof HTMLElement) slide.style.setProperty("--offset", `${getOffset(index - progress)}`)
        })
        onPositionChange(Math.round(getClamped(progress, 0, lastPosition)))
    }

    const goTo = (target: number) => {
        const track = trackRef.current
        if (!track) return
        track.scrollTo({ left: ((track.scrollWidth - track.clientWidth) * target) / lastPosition })
    }

    const getLabel = (index: number) => t("showHighlight", { position: index + 1, total: files.length })

    return (
        <>
            <CarouselPhoto>
                <Track ref={trackRef} onScroll={handleScroll}>
                    {files.map((file, index) => (
                        <Slide style={{ "--offset": getOffset(index) } as CSSProperties} key={file.name}>
                            <FittedMedia
                                file={file}
                                isActive={index === position}
                                hasControls={index === position}
                                onRatio={index === 0 ? onRatio : undefined}
                            />
                            {index !== position && (
                                <PeekButton
                                    type="button"
                                    tabIndex={-1}
                                    aria-label={getLabel(index)}
                                    onClick={() => goTo(index)}
                                />
                            )}
                        </Slide>
                    ))}
                </Track>
                <Arrow
                    $side="left"
                    type="button"
                    aria-label={t("previous")}
                    disabled={position === 0}
                    onClick={() => goTo(position - 1)}
                >
                    <LuChevronLeft />
                </Arrow>
                <Arrow
                    $side="right"
                    type="button"
                    aria-label={t("next")}
                    disabled={position === lastPosition}
                    onClick={() => goTo(position + 1)}
                >
                    <LuChevronRight />
                </Arrow>
            </CarouselPhoto>
            {isOpen && (
                <Thumbnails>
                    {files.map((file, index) => (
                        <button
                            type="button"
                            aria-label={getLabel(index)}
                            aria-pressed={index === position}
                            onClick={() => goTo(index)}
                            key={file.name}
                        >
                            <FilePreview
                                upload={file}
                                videoProps={{ controls: false, muted: true, onLoadedMetadata: showBackdropFrame }}
                                shouldHideData
                            />
                        </button>
                    ))}
                </Thumbnails>
            )}
        </>
    )
}

export default HighlightCarousel
