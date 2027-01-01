import FittedMedia from "@/components/DailyHighlight/FittedMedia"
import { Arrow, CarouselPhoto, PeekButton, Slide, Track } from "@/components/DailyHighlight/HighlightCarousel/styles"
import type { DailyHighlight } from "@/hooks/useDailyHighlights"
import { useTranslations } from "next-intl"
import { useRef } from "react"
import { LuChevronLeft, LuChevronRight } from "react-icons/lu"

type HighlightCarouselProps = {
    files: DailyHighlight[]
    position: number
    onPositionChange: (position: number) => void
}

const HighlightCarousel = ({ files, position, onPositionChange }: HighlightCarouselProps) => {
    const t = useTranslations("DailyHighlight")
    const trackRef = useRef<HTMLDivElement>(null)
    const lastPosition = files.length - 1

    const handleScroll = () => {
        const track = trackRef.current
        if (!track) return
        const scrollRange = track.scrollWidth - track.clientWidth
        if (scrollRange <= 0) return
        const progress = (track.scrollLeft / scrollRange) * lastPosition
        onPositionChange(Math.max(0, Math.min(lastPosition, Math.round(progress))))
    }

    const goTo = (target: number) => {
        const track = trackRef.current
        if (!track) return
        track.scrollTo({ left: ((track.scrollWidth - track.clientWidth) * target) / lastPosition })
    }

    const getLabel = (index: number) => t("showHighlight", { position: index + 1, total: files.length })

    return (
        <CarouselPhoto>
            <Track ref={trackRef} onScroll={handleScroll}>
                {files.map((file, index) => (
                    <Slide key={file.name}>
                        <FittedMedia
                            file={file}
                            isActive={index === position}
                            hasControls={index === position}
                            hasPoster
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
    )
}

export default HighlightCarousel
