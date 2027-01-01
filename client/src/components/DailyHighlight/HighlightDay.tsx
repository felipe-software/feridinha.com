import FittedMedia from "@/components/DailyHighlight/FittedMedia"
import HighlightCarousel from "@/components/DailyHighlight/HighlightCarousel"
import LikeButton from "@/components/DailyHighlight/LikeButton"
import { DayPage, Heading, HighlightPhoto } from "@/components/DailyHighlight/styles"
import type { DailyHighlight } from "@/hooks/useDailyHighlights"
import { useReducedMotion } from "motion/react"
import { useTranslations } from "next-intl"
import { useState } from "react"

const SCROLL = { type: "spring", duration: 0.6, bounce: 0.12 } as const
const OFFSCREEN = { today: "-100%", yesterday: "100%" }

type HighlightDayProps = {
    day: keyof typeof OFFSCREEN
    files: DailyHighlight[]
}

const HighlightDay = ({ day, files }: HighlightDayProps) => {
    const t = useTranslations("DailyHighlight")
    const prefersReducedMotion = useReducedMotion()
    const [selectedPosition, setSelectedPosition] = useState(0)
    const position = Math.min(selectedPosition, files.length - 1)
    const file = files[position]
    const title = position === 0 ? t(`${day}Title`) : t(`${day}ExtraTitle`)
    const offscreen = { y: OFFSCREEN[day] }

    return (
        <DayPage
            initial={offscreen}
            animate={{ y: 0 }}
            exit={offscreen}
            transition={prefersReducedMotion ? { duration: 0 } : SCROLL}
        >
            <Heading>
                <h2>{title}</h2>
                <p>{file.credit ? t("sentBy", { name: file.credit }) : t("sentByCommunity")}</p>
            </Heading>
            {files.length > 1 ? (
                <HighlightCarousel files={files} position={position} onPositionChange={setSelectedPosition} />
            ) : (
                <HighlightPhoto>
                    <FittedMedia file={file} hasControls hasPoster key={file.name} />
                </HighlightPhoto>
            )}
            <LikeButton name={file.name} key={file.name} />
        </DayPage>
    )
}

export default HighlightDay
