import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import { useState } from "react"
import { getErrorText } from "@/api/VisibleError"
import { mergeAccounts, type Merge } from "@/auth/linkedAccounts"
import Avatar from "@/components/account/Avatar"
import { ROW_AVATAR } from "@/components/account/LoginRow"
import MergeRow from "@/components/account/MergeRow"
import MenuCard from "@/components/account/MenuCard"
import ProviderCircle from "@/components/account/ProviderCircle"
import SheetTitle from "@/components/sheet/SheetTitle"
import ActionButton from "@/components/ui/ActionButton"
import { useHistory } from "@/history/store"
import { messages } from "@/i18n"
import checkIcon from "@/icons/solar/check-linear.svg"
import closeIcon from "@/icons/solar/close-linear.svg"

const MergeForm = ({ merge: { ticket, identities }, onClose }: { merge: Merge; onClose: () => void }) => {
    const { history } = useHistory()
    const [isPending, setIsPending] = useState(false)
    const [errorText, setErrorText] = useState<string>()

    const confirm = async () => {
        setErrorText(undefined)
        setIsPending(true)
        try {
            await mergeAccounts(ticket)
            onClose()
        } catch (error) {
            setErrorText(getErrorText(error))
            setIsPending(false)
        }
    }

    return (
        <>
            <SheetTitle text={messages.mergeTitle} />
            <StyledText text={messages.mergeWarning} fontSize={15} lineHeight={22} maxScale={1.3} />
            <MenuCard>
                <MergeRow name={history?.user.name ?? ""} detail={messages.accountKept}>
                    <Avatar image={history?.user.profileImage} size={ROW_AVATAR} />
                </MergeRow>
                {identities.map(({ provider, name }) => (
                    <MergeRow key={provider} name={name} detail={messages.accountMerged}>
                        <ProviderCircle provider={provider} size={ROW_AVATAR} />
                    </MergeRow>
                ))}
            </MenuCard>
            {errorText && <StyledText isLive text={errorText} fontSize={15} lineHeight={22} maxScale={1.3} />}
            <View layout={{ gap: 8 }}>
                <ActionButton
                    isPrimary
                    icon={checkIcon}
                    label={messages.merge}
                    isPending={isPending}
                    onPress={confirm}
                />
                <ActionButton icon={closeIcon} label={messages.cancel} onPress={onClose} />
            </View>
        </>
    )
}

export default MergeForm
