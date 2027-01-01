import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import { useEffect, useState } from "react"
import { deleteAccount } from "@/auth/deleteAccount"
import SheetTitle from "@/components/sheet/SheetTitle"
import ActionButton from "@/components/ui/ActionButton"
import LockedButton from "@/components/ui/LockedButton"
import { messages } from "@/i18n"
import closeIcon from "@/icons/solar/close-linear.svg"
import trashIcon from "@/icons/solar/trash-bin-minimalistic-linear.svg"

const LOCK_DURATION = 10_000

const DeleteAccountForm = ({ onCancel }: { onCancel: () => void }) => {
    const [isLocked, setIsLocked] = useState(true)
    const [isPending, setIsPending] = useState(false)
    const [hasError, setHasError] = useState(false)

    useEffect(() => {
        const timeout = setTimeout(() => setIsLocked(false), LOCK_DURATION)
        return () => clearTimeout(timeout)
    }, [])

    const confirm = async () => {
        setHasError(false)
        setIsPending(true)
        try {
            await deleteAccount()
        } catch {
            setHasError(true)
            setIsPending(false)
        }
    }

    return (
        <>
            <SheetTitle text={messages.deleteAccountTitle} />
            <StyledText text={messages.deleteAccountWarning} fontSize={15} lineHeight={22} maxScale={1.3} />
            {hasError && <StyledText isLive text={messages.deleteAccountError} fontSize={15} maxScale={1.3} />}
            <View layout={{ gap: 8 }}>
                {isLocked ? (
                    <LockedButton icon={trashIcon} label={messages.deleteAccount} duration={LOCK_DURATION} />
                ) : (
                    <ActionButton
                        icon={trashIcon}
                        label={messages.deleteAccount}
                        isPending={isPending}
                        onPress={confirm}
                    />
                )}
                <ActionButton isPrimary icon={closeIcon} label={messages.cancel} onPress={onCancel} />
            </View>
        </>
    )
}

export default DeleteAccountForm
