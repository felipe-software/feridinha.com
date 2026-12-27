import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import { useState } from "react"
import { useScreen } from "@/analytics/useScreen"
import Avatar from "@/components/gallery/Avatar"
import DeleteAccountForm from "@/components/gallery/DeleteAccountForm"
import ContentSheet from "@/components/sheet/ContentSheet"
import ActionButton from "@/components/ui/ActionButton"
import { endSession } from "@/history/store"
import type { History } from "@/history/types"
import { messages } from "@/i18n"
import logoutIcon from "@/icons/logout.svg"
import trashIcon from "@/icons/trash.svg"

type Props = { user?: History["user"]; onClosed: () => void }

const AccountSheet = ({ user, onClosed }: Props) => {
    const [isDeleting, setIsDeleting] = useState(false)

    useScreen(isDeleting ? "Delete account" : "Account")

    return (
        <ContentSheet onClosed={onClosed}>
            {(close) =>
                isDeleting ? (
                    <DeleteAccountForm onCancel={close} />
                ) : (
                    <>
                        <View layout={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                            <Avatar image={user?.profileImage} />
                            <StyledText
                                text={user?.name ?? messages.account}
                                weight={700}
                                fontSize={22}
                                maxScale={1.3}
                                lines={1}
                                isPrivate
                                layout={{ flex: 1 }}
                            />
                        </View>
                        <View layout={{ gap: 8 }}>
                            <ActionButton icon={logoutIcon} label={messages.logOut} onPress={endSession} />
                            <ActionButton
                                icon={trashIcon}
                                label={messages.deleteAccount}
                                onPress={() => setIsDeleting(true)}
                            />
                        </View>
                    </>
                )
            }
        </ContentSheet>
    )
}

export default AccountSheet
