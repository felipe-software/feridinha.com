import FittedMedia from "@/components/DailyHighlight/FittedMedia"
import { CheckboxField, CreditField, ModalContainer, Preview, PrimaryButton } from "@/components/DailyHighlight/styles"
import { useSuggestHighlightMutation } from "@/hooks/mutations/useSuggestHighlightMutation"
import type { HighlightFile } from "@/hooks/useDailyHighlights"
import { useModalStore } from "@/hooks/useModalStore"
import { useIsLoggedIn } from "@/hooks/useSession"
import useUserDataStore from "@/hooks/useUserDataStore"
import { useTranslations } from "next-intl"
import { type FormEvent, useState } from "react"
import { LuStar, LuX } from "react-icons/lu"
import { useEventListener } from "usehooks-ts"

type SendHighlightModalProps = { file: HighlightFile; onSent: () => void }

const SendHighlightModal = ({ file, onSent }: SendHighlightModalProps) => {
    const t = useTranslations("DailyHighlight")
    const setModalPage = useModalStore((state) => state.setPage)
    const isLoggedIn = useIsLoggedIn()
    const accountName = useUserDataStore((state) => state.userData?.name)
    const [typedName, setTypedName] = useState("")
    const [isNameHidden, setIsNameHidden] = useState(false)
    const credit = typedName.trim()
    const visibleAccountName = isNameHidden ? undefined : accountName
    const shownName = isLoggedIn ? visibleAccountName : credit
    const close = () => setModalPage(null)
    const { mutate: suggest, isPending } = useSuggestHighlightMutation({ onSent })
    const isNameLoading = isLoggedIn && !isNameHidden && !accountName
    const isBusy = isPending || isNameLoading

    useEventListener("keydown", (event) => {
        if (event.key === "Escape") close()
    })

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault()
        suggest(
            { name: file.name, ...(isLoggedIn ? { isNameHidden } : { credit }) },
            { onSuccess: ({ success }) => success && close() },
        )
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
                <p>{shownName ? t("sentBy", { name: shownName }) : t("sentByCommunity")}</p>
                <div>
                    <FittedMedia file={file} />
                </div>
            </Preview>
            <form onSubmit={handleSubmit}>
                {isLoggedIn ? (
                    <CheckboxField>
                        <input
                            type="checkbox"
                            checked={isNameHidden}
                            onChange={(event) => setIsNameHidden(event.target.checked)}
                        />
                        {t("hideName")}
                    </CheckboxField>
                ) : (
                    <CreditField>
                        <span>
                            {t("credit")} <small>{t("optional")}</small>
                        </span>
                        <input
                            value={typedName}
                            onChange={(event) => setTypedName(event.target.value)}
                            maxLength={40}
                        />
                    </CreditField>
                )}
                <PrimaryButton
                    variant="grey"
                    type="submit"
                    icon={<LuStar />}
                    isLoading={isBusy}
                    disabled={isBusy}
                    autoFocus
                >
                    {t("send")}
                </PrimaryButton>
            </form>
        </ModalContainer>
    )
}

export default SendHighlightModal
