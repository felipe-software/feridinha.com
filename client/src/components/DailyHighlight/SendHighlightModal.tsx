import FittedMedia from "@/components/DailyHighlight/FittedMedia"
import { CreditField, ModalContainer, Preview, PrimaryButton } from "@/components/DailyHighlight/styles"
import { useSuggestHighlightMutation } from "@/hooks/mutations/useSuggestHighlightMutation"
import type { HighlightFile } from "@/hooks/useDailyHighlights"
import { useModalStore } from "@/hooks/useModalStore"
import { useTranslations } from "next-intl"
import { type FormEvent, useState } from "react"
import { LuStar, LuX } from "react-icons/lu"

type SendHighlightModalProps = { file: HighlightFile; onSent: () => void }

const SendHighlightModal = ({ file, onSent }: SendHighlightModalProps) => {
    const t = useTranslations("DailyHighlight")
    const setModalPage = useModalStore((state) => state.setPage)
    const [credit, setCredit] = useState("")
    const name = credit.trim()
    const close = () => setModalPage(null)
    const { mutate: suggest, isPending } = useSuggestHighlightMutation({
        onSent: () => {
            close()
            onSent()
        },
    })

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault()
        suggest({ name: file.name, credit: name })
    }

    return (
        <ModalContainer
            role="dialog"
            aria-modal="true"
            aria-labelledby="highlight-title"
            onClick={(event) => event.stopPropagation()}
        >
            <button className="close" type="button" aria-label={t("close")} onClick={close}>
                <LuX />
            </button>
            <header>
                <h1 id="highlight-title">{t("sendTitle")}</h1>
                <p>{t("sendText")}</p>
            </header>
            <Preview>
                <h2>{t("todayTitle")}</h2>
                <p>{name ? t("sentBy", { name }) : t("sentByCommunity")}</p>
                <div>
                    <FittedMedia file={file} />
                </div>
            </Preview>
            <form onSubmit={handleSubmit}>
                <CreditField>
                    <span>
                        {t("credit")} <small>{t("optional")}</small>
                    </span>
                    <input value={credit} onChange={(event) => setCredit(event.target.value)} maxLength={40} />
                </CreditField>
                <PrimaryButton variant="grey" type="submit" icon={<LuStar />} isLoading={isPending} disabled={isPending} autoFocus>
                    {t("send")}
                </PrimaryButton>
            </form>
        </ModalContainer>
    )
}

export default SendHighlightModal
