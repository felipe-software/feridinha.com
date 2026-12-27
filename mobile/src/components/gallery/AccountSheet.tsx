import LogoutIcon from "@expo/material-symbols/logout.xml"
import { Host } from "@expo/ui/jetpack-compose"
import { Text, View } from "react-native"
import ActionButton from "@/components/ActionButton"
import ContentSheet from "@/components/ContentSheet"
import Avatar from "@/components/gallery/Avatar"
import { endSession } from "@/history/store"
import type { History } from "@/history/types"
import { messages } from "@/i18n"
import { materialTheme } from "@/theme"

type Props = { user?: History["user"]; onClosed: () => void }

const AccountSheet = ({ user, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {() => (
            <>
                <View className="flex-row items-center gap-3.5">
                    <Avatar image={user?.profileImage} />
                    <Text
                        maxFontSizeMultiplier={1.3}
                        numberOfLines={1}
                        className="flex-1 font-sans text-[22px] font-bold text-foreground"
                    >
                        {user?.name ?? messages.account}
                    </Text>
                </View>
                <Host matchContents={{ vertical: true }} {...materialTheme}>
                    <ActionButton icon={LogoutIcon} label={messages.logOut} onClick={endSession} />
                </Host>
            </>
        )}
    </ContentSheet>
)

export default AccountSheet
