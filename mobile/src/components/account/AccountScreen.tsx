import { StyledText } from "app-controls"
import { ScrollView, ScrollViewContent, useSafeAreaInsets, View } from "nitro-ui-renderer"
import Avatar from "@/components/account/Avatar"
import MenuCard from "@/components/account/MenuCard"
import MenuItem from "@/components/account/MenuItem"
import { getDockSpace } from "@/components/tabs/TabDock"
import ActionButton from "@/components/ui/ActionButton"
import { endSession, useHistory, useIsLoggedIn } from "@/history/store"
import { messages } from "@/i18n"
import helpIcon from "@/icons/solar/question-circle-linear.svg"
import loginIcon from "@/icons/solar/login-2-linear.svg"
import logoutIcon from "@/icons/solar/logout-2-linear.svg"
import trashIcon from "@/icons/solar/trash-bin-minimalistic-linear.svg"
import { goToStep } from "@/onboarding/step"

const AccountScreen = ({ onDelete }: { onDelete: () => void }) => {
    const { top, bottom } = useSafeAreaInsets()
    const isLoggedIn = useIsLoggedIn()
    const user = useHistory().history?.user

    return (
        <ScrollView showsVerticalScrollIndicator={false}>
            <ScrollViewContent
                layout={{
                    gap: 16,
                    paddingTop: top + 16,
                    paddingHorizontal: 16,
                    paddingBottom: getDockSpace(bottom),
                }}
            >
                <View layout={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                    <Avatar image={user?.profileImage} />
                    <StyledText
                        role="header"
                        text={user?.name ?? messages.account}
                        weight={700}
                        fontSize={22}
                        maxScale={1.3}
                        lines={1}
                        layout={{ flex: 1 }}
                    />
                </View>
                {!isLoggedIn && (
                    <ActionButton isPrimary icon={loginIcon} label={messages.login} onPress={() => goToStep("login")} />
                )}
                <MenuCard>
                    <MenuItem icon={helpIcon} label={messages.howToUse} onPress={() => goToStep("button")} />
                </MenuCard>
                {isLoggedIn && (
                    <MenuCard>
                        <MenuItem icon={logoutIcon} label={messages.logOut} onPress={endSession} />
                        <MenuItem icon={trashIcon} label={messages.deleteAccount} onPress={onDelete} />
                    </MenuCard>
                )}
            </ScrollViewContent>
        </ScrollView>
    )
}

export default AccountScreen
