import BadgesLink from "@/components/DailyHighlight/BadgesLink"
import ExtensionBanner from "@/components/DailyHighlight/ExtensionBanner"
import HighlightDay from "@/components/DailyHighlight/HighlightDay"
import { HighlightShowcase, Tabs } from "@/components/DailyHighlight/styles"
import { Frame, Slogan, Stage } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import type { DailyHighlight as Highlight } from "@/hooks/useDailyHighlights"
import useExtensionCookie from "@/hooks/useExtensionCookie"
import { AnimatePresence } from "motion/react"
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"

const SLOGAN_DURATION = 800
const DAYS = ["today", "yesterday"] as const

type DailyHighlightProps = { days: Highlight[][]; hasExtension: boolean }

const DailyHighlight = ({ days, hasExtension }: DailyHighlightProps) => {
    const t = useTranslations("DailyHighlight")
    const tLanding = useTranslations("Landing")
    const [isReady, setIsReady] = useState(false)
    const [selectedIndex, setSelectedIndex] = useState(0)
    const hasHighlight = days.length > 0
    const isOpen = hasHighlight && isReady
    const index = Math.max(Math.min(selectedIndex, days.length - 1), 0)
    const files = days[index] ?? []
    const day = DAYS[index]
    const hasTabs = days.length > 1

    useExtensionCookie()

    useEffect(() => {
        const timer = setTimeout(() => setIsReady(true), SLOGAN_DURATION)
        return () => clearTimeout(timer)
    }, [])

    return (
        <HighlightShowcase
            $hasExtras={files.length > 1}
            $hasTabs={hasTabs}
            data-tutorial="true"
            data-highlight="true"
            data-open={isOpen}
        >
            <Slogan className="main-text no-select">{tLanding.rich("heroTitle", { f: (chunks) => chunks })}</Slogan>
            <Stage>
                {isOpen && hasTabs && (
                    <Tabs $index={index} role="group" aria-label={t("days")}>
                        {days.map(([highlight], dayIndex) => (
                            <button
                                type="button"
                                aria-pressed={dayIndex === index}
                                onClick={() => setSelectedIndex(dayIndex)}
                                key={highlight.name}
                            >
                                {t(DAYS[dayIndex])}
                            </button>
                        ))}
                    </Tabs>
                )}
                <Frame>
                    <AnimatePresence initial={false}>
                        {hasHighlight && <HighlightDay day={day} files={files} key={day} />}
                    </AnimatePresence>
                    {isOpen && <BadgesLink />}
                </Frame>
                {!hasExtension && <ExtensionBanner />}
            </Stage>
        </HighlightShowcase>
    )
}

export default DailyHighlight
