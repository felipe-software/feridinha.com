import { Button } from "@/components/Button"
import { ConfirmBox } from "@/components/deleteAccount/styles"
import { useDeleteAccountMutation } from "@/hooks/mutations/useDeleteAccountMutation"
import { useModalStore } from "@/hooks/useModalStore"
import { useRouter } from "@/i18n/navigation"
import { clearAuthSession } from "@/services/api/authSession"
import { useTranslations } from "next-intl"
import { useEffect } from "react"
import { toast } from "react-toastify"

const TITLE_ID = "confirm-deletion-title"
const MESSAGE_ID = "confirm-deletion-message"

const ConfirmDeletionModal = ({ name }: { name: string }) => {
    const t = useTranslations("DeleteAccount")
    const router = useRouter()
    const setModalPage = useModalStore((state) => state.setPage)

    const { mutate: deleteAccount, isPending } = useDeleteAccountMutation({
        onSuccess: async (response) => {
            if (!response.success) {
                toast.error(response.error)
                return
            }
            await clearAuthSession()
            toast.success(t("success"))
            router.push("/")
        },
        onError: () => {
            toast.error(t("error"))
        },
    })

    useEffect(() => {
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setModalPage(null)
        }
        window.addEventListener("keydown", closeOnEscape)
        return () => window.removeEventListener("keydown", closeOnEscape)
    }, [setModalPage])

    return (
        <ConfirmBox
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={TITLE_ID}
            aria-describedby={MESSAGE_ID}
            onClick={(event) => event.stopPropagation()}
        >
            <h1 id={TITLE_ID}>{t("link")}</h1>
            <p id={MESSAGE_ID}>
                {t.rich("confirm", { name, strong: (chunks) => <strong>{chunks}</strong> })}
            </p>
            <div className="actions">
                <Button variant="grey" autoFocus disabled={isPending} onClick={() => setModalPage(null)}>
                    {t("cancel")}
                </Button>
                <Button variant="red" isLoading={isPending} disabled={isPending} onClick={() => deleteAccount()}>
                    {t("confirmAction")}
                </Button>
            </div>
        </ConfirmBox>
    )
}

export default ConfirmDeletionModal
