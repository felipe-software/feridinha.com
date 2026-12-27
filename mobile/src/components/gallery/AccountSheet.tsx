import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import Avatar from "@/components/gallery/Avatar"
import ContentSheet from "@/components/sheet/ContentSheet"
import ActionButton from "@/components/ui/ActionButton"
import { endSession } from "@/history/store"
import type { History } from "@/history/types"
import { messages } from "@/i18n"
import logoutIcon from "@/icons/logout.svg"

type Props = { user?: History["user"]; onClosed: () => void }

const AccountSheet = ({ user, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {() => (
            <>
                <View layout={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                    <Avatar image={user?.profileImage} />
                    <StyledText
                        text={user?.name ?? messages.account}
                        weight={700}
                        fontSize={22}
                        maxScale={1.3}
                        lines={1}
                        layout={{ flex: 1 }}
                    />
                </View>
                <ActionButton icon={logoutIcon} label={messages.logOut} onPress={endSession} />
            </>
        )}
    </ContentSheet>
)

export default AccountSheet
