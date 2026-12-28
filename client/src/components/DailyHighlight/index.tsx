import FittedMedia from "@/components/DailyHighlight/FittedMedia"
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

const DailyHighlight = ({ highlights }: { highlights: Highlight[] }) => {
    const t = useTranslations("DailyHighlight")
    const tLanding = useTranslations("Landing")
    const setModalPage = useModalStore((state) => state.setPage)
    const [isOpen, setIsOpen] = useState(false)
    const [selectedIndex, setSelectedIndex] = useState(0)
    const [ratio, setRatio] = useState(MIN_RATIO)
    const index = Math.min(selectedIndex, highlights.length - 1)
    const file = highlights[index]
    const day = DAYS[index]

    useEffect(() => {
        const timer = setTimeout(() => setIsOpen(true), SLOGAN_DURATION)
        return () => clearTimeout(timer)
    }, [])

    return (
        <HighlightShowcase $letter={{ x: 0, y: 0 }} $ratio={ratio} data-tutorial="true" data-open={isOpen}>
            <Slogan className="main-text no-select">{tLanding.rich("heroTitle", { f: (chunks) => chunks })}</Slogan>
            <Stage>
                {isOpen && highlights.length > 1 && (
                    <Tabs $index={index} role="group" aria-label={t("days")}>
                        {highlights.map((highlight, position) => (
                            <button
                                type="button"
                                aria-pressed={position === index}
                                onClick={() => setSelectedIndex(position)}
                                key={highlight.name}
                            >
                                {t(DAYS[position])}
                            </button>
                        ))}
                    </Tabs>
                )}
                <Frame>
                    <Heading>
                        <h2>{t(`${day}Title`)}</h2>
                        <p>{file.credit ? t("sentBy", { name: file.credit }) : t("sentByCommunity")}</p>
                    </Heading>
                    <HighlightPhoto>
                        <FittedMedia file={file} hasControls onRatio={setRatio} key={file.name} />
                    </HighlightPhoto>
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
