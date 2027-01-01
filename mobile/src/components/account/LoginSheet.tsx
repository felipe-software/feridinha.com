import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import { PROVIDERS } from "@/auth/providers"
import type { LinkedAccount } from "@/auth/types"
import { AVATAR_SIZE } from "@/components/account/Avatar"
import LoginAvatar from "@/components/account/LoginAvatar"
import ContentSheet from "@/components/sheet/ContentSheet"
import ActionButton from "@/components/ui/ActionButton"
import { messages } from "@/i18n"
import { formatDate } from "@/i18n/formatDate"
import logoutIcon from "@/icons/solar/logout-2-linear.svg"
import userIcon from "@/icons/solar/user-bold.svg"
import { colors } from "@/theme/colors"

type Props = {
    account: LinkedAccount
    isOnlyLogin: boolean
    onUseProfile: () => void
    onUnlink: () => void
    onClosed: () => void
}

const LoginSheet = ({ account, isOnlyLogin, onUseProfile, onUnlink, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {(close) => {
            const applyProfile = () => {
                close()
                onUseProfile()
            }
            return (
                <>
                    <View layout={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
                        <LoginAvatar account={account} size={AVATAR_SIZE} ringColor={colors.base} />
                        <View layout={{ flex: 1 }}>
                            <StyledText
                                role="header"
                                text={account.name}
                                weight={700}
                                fontSize={24}
                                lineHeight={30}
                                maxScale={1.3}
                                lines={2}
                            />
                            <StyledText
                                text={messages.linkedSince(
                                    PROVIDERS[account.provider].name,
                                    formatDate(account.linkedAt),
                                )}
                                color={colors.listMuted}
                                fontSize={14}
                                lineHeight={20}
                                maxScale={1.3}
                            />
                        </View>
                    </View>
                    {isOnlyLogin && (
                        <StyledText text={messages.onlyLogin} fontSize={15} lineHeight={22} maxScale={1.3} />
                    )}
                    {!isOnlyLogin && (
                        <View layout={{ gap: 8 }}>
                            {!account.isPrimary && (
                                <ActionButton
                                    isPrimary
                                    icon={userIcon}
                                    label={messages.useProfile}
                                    onPress={applyProfile}
                                />
                            )}
                            <ActionButton icon={logoutIcon} label={messages.unlink} onPress={onUnlink} />
                        </View>
                    )}
                </>
            )
        }}
    </ContentSheet>
)

export default LoginSheet
