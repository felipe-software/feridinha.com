import { ScrollView, ScrollViewContent, useSafeAreaInsets, View } from "nitro-ui-renderer"
import { PROVIDERS } from "@/auth/providers"
import Achievements from "@/components/account/Achievements"
import MenuCard from "@/components/account/MenuCard"
import MenuItem from "@/components/account/MenuItem"
import ProfileHeader from "@/components/account/ProfileHeader"
import { openRepository } from "@/components/account/openRepository"
import { getDockSpace } from "@/components/tabs/TabDock"
import ActionButton from "@/components/ui/ActionButton"
import { REPOSITORY } from "@/config"
import { endSession, useHistory, useIsLoggedIn } from "@/history/store"
import type { Achievement } from "@/history/types"
import { messages } from "@/i18n"
import githubIcon from "@/icons/github.svg"
import fileIcon from "@/icons/solar/file-linear.svg"
import keyIcon from "@/icons/solar/key-minimalistic-linear.svg"
import helpIcon from "@/icons/solar/question-circle-linear.svg"
import logoutIcon from "@/icons/solar/logout-2-linear.svg"
import trashIcon from "@/icons/solar/trash-bin-minimalistic-linear.svg"
import userIcon from "@/icons/solar/user-bold.svg"
import linkedIcon from "@/icons/solar/user-linear.svg"
import { goToStep } from "@/onboarding/step"

const REPOSITORY_NAME = "feridinha.com"

type Props = {
    onDelete: () => void
    onOpenLogins: () => void
    onOpenApiKeys: () => void
    onOpenLicenses: () => void
    onOpenAchievement: (achievement: Achievement) => void
}

const AccountScreen = ({ onDelete, onOpenLogins, onOpenApiKeys, onOpenLicenses, onOpenAchievement }: Props) => {
    const { bottom } = useSafeAreaInsets()
    const isLoggedIn = useIsLoggedIn()
    const { history, hasError } = useHistory()
    const achievements = history?.achievements
    const linkedAccounts = history?.linkedAccounts
    const isLoading = isLoggedIn && !achievements && !hasError

    return (
        <ScrollView showsVerticalScrollIndicator={false}>
            <ScrollViewContent layout={{ paddingBottom: getDockSpace(bottom) }}>
                <ProfileHeader history={history} isLoading={isLoading} />
                {!isLoading && (
                    <View layout={{ gap: 16, paddingHorizontal: 16 }}>
                        {!isLoggedIn && (
                            <ActionButton
                                isPrimary
                                icon={userIcon}
                                label={messages.login}
                                onPress={() => goToStep("login")}
                            />
                        )}
                        {!!achievements?.length && (
                            <Achievements achievements={achievements} onOpen={onOpenAchievement} />
                        )}
                        {linkedAccounts && (
                            <MenuCard>
                                <MenuItem
                                    icon={linkedIcon}
                                    label={messages.linkedAccounts}
                                    value={linkedAccounts.map(({ provider }) => PROVIDERS[provider].name).join(", ")}
                                    onPress={onOpenLogins}
                                />
                                <MenuItem icon={keyIcon} label={messages.apiKeys} onPress={onOpenApiKeys} />
                            </MenuCard>
                        )}
                        <MenuCard>
                            <MenuItem icon={helpIcon} label={messages.howToUse} onPress={() => goToStep("intro")} />
                            <MenuItem icon={fileIcon} label={messages.licenses} onPress={onOpenLicenses} />
                            <MenuItem
                                icon={githubIcon}
                                label={messages.sourceCode}
                                value={REPOSITORY_NAME}
                                onPress={() => openRepository(REPOSITORY)}
                            />
                        </MenuCard>
                        {isLoggedIn && (
                            <MenuCard>
                                <MenuItem icon={logoutIcon} label={messages.logOut} onPress={endSession} />
                                <MenuItem icon={trashIcon} label={messages.deleteAccount} onPress={onDelete} />
                            </MenuCard>
                        )}
                    </View>
                )}
            </ScrollViewContent>
        </ScrollView>
    )
}

export default AccountScreen
