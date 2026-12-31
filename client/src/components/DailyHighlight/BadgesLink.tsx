import HighlightBadges from "@/components/DailyHighlight/HighlightBadges"
import HighlightModal from "@/components/DailyHighlight/HighlightModal"
import { BadgesButton } from "@/components/DailyHighlight/styles"
import { useModalStore } from "@/hooks/useModalStore"
import { useTranslations } from "next-intl"

const BadgesLink = () => {
    const t = useTranslations("DailyHighlight")
    const setModalPage = useModalStore((state) => state.setPage)

    return (
        <BadgesButton type="button" aria-haspopup="dialog" onClick={() => setModalPage({ jsx: <HighlightModal /> })}>
            <span className="long">{t("badgesOffer")}</span>
            <span className="short">{t("badgesTitle")}</span>
            <HighlightBadges />
        </BadgesButton>
    )
}

export default BadgesLink
