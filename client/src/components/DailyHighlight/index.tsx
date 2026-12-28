import FittedMedia from "@/components/DailyHighlight/FittedMedia"
import HighlightCarousel from "@/components/DailyHighlight/HighlightCarousel"
import HighlightModal from "@/components/DailyHighlight/HighlightModal"
import LikeButton from "@/components/DailyHighlight/LikeButton"
import {
    Footnote,
    Heading,
    HighlightPhoto,
    HighlightShowcase,
    LinkButton,
    MIN_RATIO,
    Tabs,
} from "@/components/DailyHighlight/styles"
import { Frame, Slogan, Stage } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import type { DailyHighlight as Highlight } from "@/hooks/useDailyHighlights"
import { useModalStore } from "@/hooks/useModalStore"
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"

const SLOGAN_DURATION = 800
const DAYS = ["today", "yesterday"] as const

const DailyHighlight = ({ days }: { days: Highlight[][] }) => {
    const t = useTranslations("DailyHighlight")
    const tLanding = useTranslations("Landing")
    const setModalPage = useModalStore((state) => state.setPage)
    const [isOpen, setIsOpen] = useState(false)
    const [selectedIndex, setSelectedIndex] = useState(0)
    const [selectedPosition, setSelectedPosition] = useState(0)
    const [ratio, setRatio] = useState(MIN_RATIO)
    const index = Math.min(selectedIndex, days.length - 1)
    const files = days[index]
    const position = Math.min(selectedPosition, files.length - 1)
    const file = files[position]
    const day = DAYS[index]
    const hasExtras = files.length > 1
    const title = position === 0 ? t(`${day}Title`) : t(`${day}ExtraTitle`)

    const selectDay = (dayIndex: number) => {
        setSelectedIndex(dayIndex)
        setSelectedPosition(0)
    }

    useEffect(() => {
        const timer = setTimeout(() => setIsOpen(true), SLOGAN_DURATION)
        return () => clearTimeout(timer)
    }, [])

    return (
        <HighlightShowcase
            $letter={{ x: 0, y: 0 }}
            $ratio={ratio}
            $hasExtras={hasExtras}
            data-tutorial="true"
            data-open={isOpen}
        >
            <Slogan className="main-text no-select">{tLanding.rich("heroTitle", { f: (chunks) => chunks })}</Slogan>
            <Stage>
                {isOpen && days.length > 1 && (
                    <Tabs $index={index} role="group" aria-label={t("days")}>
                        {days.map(([highlight], dayIndex) => (
                            <button
                                type="button"
                                aria-pressed={dayIndex === index}
                                onClick={() => selectDay(dayIndex)}
                                key={highlight.name}
                            >
                                {t(DAYS[dayIndex])}
                            </button>
                        ))}
                    </Tabs>
                )}
                <Frame>
                    <Heading>
                        <h2>{title}</h2>
                        <p>{file.credit ? t("sentBy", { name: file.credit }) : t("sentByCommunity")}</p>
                    </Heading>
                    {hasExtras ? (
                        <HighlightCarousel
                            files={files}
                            position={position}
                            isOpen={isOpen}
                            onPositionChange={setSelectedPosition}
                            onRatio={setRatio}
                            key={day}
                        />
                    ) : (
                        <HighlightPhoto>
                            <FittedMedia file={file} hasControls onRatio={setRatio} key={file.name} />
                        </HighlightPhoto>
                    )}
                    {isOpen && <LikeButton name={file.name} key={file.name} />}
                </Frame>
                {isOpen && (
                    <Footnote>
                        {t("manualSelection")}{" "}
                        <LinkButton
                            type="button"
                            onClick={() => setModalPage({ jsx: <HighlightModal /> })}
                        >
                            {t("howItWorks")}
                        </LinkButton>
                    </Footnote>
                )}
            </Stage>
        </HighlightShowcase>
    )
}

export default DailyHighlight
