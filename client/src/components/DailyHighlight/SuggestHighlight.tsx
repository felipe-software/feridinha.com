import { Button } from "@/components/Button"
import SendHighlightModal from "@/components/DailyHighlight/SendHighlightModal"
import { Balloon, Offer, StarButton } from "@/components/DailyHighlight/styles"
import { getFileType } from "@/components/FilePreviewGrid"
import useDailyHighlights, { type HighlightFile } from "@/hooks/useDailyHighlights"
import useHighlightOffer from "@/hooks/useHighlightOffer"
import { useModalStore } from "@/hooks/useModalStore"
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"
import { LuStar, LuX } from "react-icons/lu"
import { useDebounceValue } from "usehooks-ts"

const ROW_ENTRANCE_DURATION = 600
const THANKS_DURATION = 3500
const HOVER_DELAY = 150
const DISMISS_COOLDOWN = 800
const POPPER_OPTIONS = { modifiers: [{ name: "preventOverflow", options: { padding: 12 } }] }

const SuggestHighlight = ({ file }: { file: HighlightFile }) => {
    const { name, mimeType } = file
    const t = useTranslations("DailyHighlight")
    const isAvailable = useDailyHighlights().length > 0
    const setModalPage = useModalStore((state) => state.setPage)
    const { openFile, dismissedAt, offer, show, close, dismiss } = useHighlightOffer()
    const [isSent, setIsSent] = useState(false)
    const [isHovered, setIsHovered] = useDebounceValue(false, HOVER_DELAY)

    useEffect(() => {
        if (!isAvailable) return
        const timer = setTimeout(() => offer(name), ROW_ENTRANCE_DURATION)
        return () => clearTimeout(timer)
    }, [isAvailable, name, offer])

    useEffect(() => {
        if (!isSent) return
        const timer = setTimeout(() => close(name), THANKS_DURATION)
        return () => clearTimeout(timer)
    }, [isSent, name, close])

    if (!isAvailable) return null

    const handleSent = () => {
        setIsSent(true)
        show(name)
    }

    const handleHover = () => {
        const wasJustDismissed = Date.now() - dismissedAt < DISMISS_COOLDOWN
        if (wasJustDismissed) return
        if (openFile && openFile !== name) close(openFile)
        setIsHovered(true)
    }

    const handleDismiss = () => {
        setIsHovered(false)
        dismiss()
    }

    const openSendModal = () => {
        setIsHovered(false)
        close(name)
        setModalPage({ jsx: <SendHighlightModal file={file} onSent={handleSent} /> })
    }

    const offerContent = (
        <Offer>
            <Button className="share" variant="transparent" type="button" onClick={openSendModal}>
                <img src="/feelsokayman.svg" alt="" />
                <span>{t("offer", { type: getFileType(mimeType) })}</span>
            </Button>
            <Button className="close" variant="transparent" type="button" aria-label={t("close")} onClick={handleDismiss}>
                <LuX size="1rem" />
            </Button>
        </Offer>
    )

    return (
        <div onMouseEnter={handleHover} onMouseLeave={() => setIsHovered(false)}>
            <Balloon
                content={isSent ? <strong role="status">{t("sent")}</strong> : offerContent}
                visible={isHovered || openFile === name}
                appendTo={() => document.body}
                placement="top-end"
                offset={[8, 10]}
                popperOptions={POPPER_OPTIONS}
                maxWidth="none"
                zIndex={9}
                interactive
            >
                <div>
                    <StarButton
                        variant="grey"
                        type="button"
                        aria-label={isSent ? t("sent") : t("sendTitle")}
                        disabled={isSent}
                        onClick={openSendModal}
                    >
                        <LuStar size="1.25rem" />
                    </StarButton>
                </div>
            </Balloon>
        </div>
    )
}

export default SuggestHighlight
