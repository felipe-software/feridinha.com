import { ScrollView, ScrollViewContent, useSafeAreaInsets, View } from "nitro-ui-renderer"
import Achievements from "@/components/account/Achievements"
import MenuCard from "@/components/account/MenuCard"
import MenuItem from "@/components/account/MenuItem"
import ProfileHeader from "@/components/account/ProfileHeader"
import SourceCode from "@/components/account/SourceCode"
import { getDockSpace } from "@/components/tabs/TabDock"
import ActionButton from "@/components/ui/ActionButton"
import { endSession, useHistory, useIsLoggedIn } from "@/history/store"
import type { Achievement } from "@/history/types"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import fileIcon from "@/icons/solar/file-linear.svg"
import helpIcon from "@/icons/solar/question-circle-linear.svg"
import loginIcon from "@/icons/solar/login-2-linear.svg"
import logoutIcon from "@/icons/solar/logout-2-linear.svg"
import trashIcon from "@/icons/solar/trash-bin-minimalistic-linear.svg"
import { goToStep } from "@/onboarding/step"

type Props = {
    onDelete: () => void
    onOpenLicenses: () => void
    onOpenAchievement: (achievement: Achievement) => void
}

const AccountScreen = ({ onDelete, onOpenLicenses, onOpenAchievement }: Props) => {
    const { bottom } = useSafeAreaInsets()
    const { height } = useWindowSize()
    const isLoggedIn = useIsLoggedIn()
    const { history, hasError } = useHistory()
    const achievements = history?.achievements
    const isLoading = isLoggedIn && !achievements && !hasError

    return (
        <ScrollView showsVerticalScrollIndicator={false}>
            <ScrollViewContent layout={{ minHeight: height, paddingBottom: getDockSpace(bottom) }}>
                <ProfileHeader history={history} isLoading={isLoading} />
                {!isLoading && (
                    <View layout={{ flexGrow: 1, gap: 16, paddingHorizontal: 16 }}>
                        {!isLoggedIn && (
                            <ActionButton
                                isPrimary
                                icon={loginIcon}
                                label={messages.login}
                                onPress={() => goToStep("login")}
                            />
                        )}
                        {!!achievements?.length && (
                            <Achievements achievements={achievements} onOpen={onOpenAchievement} />
                        )}
                        <MenuCard>
                            <MenuItem icon={helpIcon} label={messages.howToUse} onPress={() => goToStep("intro")} />
                            <MenuItem icon={fileIcon} label={messages.licenses} onPress={onOpenLicenses} />
                        </MenuCard>
                        {isLoggedIn && (
                            <MenuCard>
                                <MenuItem icon={logoutIcon} label={messages.logOut} onPress={endSession} />
                                <MenuItem icon={trashIcon} label={messages.deleteAccount} onPress={onDelete} />
                            </MenuCard>
                        )}
                        <View layout={{ flexGrow: 1, justifyContent: "flex-end" }}>
                            <SourceCode />
                        </View>
                    </View>
                )}
            </ScrollViewContent>
        </ScrollView>
    )
}

export default AccountScreen
