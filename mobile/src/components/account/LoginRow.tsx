import { Loader, StyledText, Touchable } from "app-controls"
import { View } from "nitro-ui-renderer"
import { PROVIDERS } from "@/auth/providers"
import type { LinkedAccount, LoginProvider } from "@/auth/types"
import IdentityText from "@/components/account/IdentityText"
import LoginAvatar from "@/components/account/LoginAvatar"
import { CARD_SIDE } from "@/components/account/MenuCard"
import ProviderCircle from "@/components/account/ProviderCircle"
import { messages } from "@/i18n"
import { colors } from "@/theme/colors"

export const ROW_AVATAR = 44
const LOADER_SIZE = 22

type Props = {
    provider: LoginProvider
    account?: LinkedAccount
    isPending: boolean
    isDisabled: boolean
    onPress: () => void
}

const LoginRow = ({ provider, account, isPending, isDisabled, onPress }: Props) => {
    const providerName = PROVIDERS[provider].name
    const name = account?.name ?? providerName
    const detail = account ? providerName : messages.notLinked
    const action = account ? undefined : messages.link
    const status = account?.isPrimary ? messages.mainProfile : undefined

    return (
        <Touchable
            role="button"
            label={[name, detail, status, action].filter(Boolean).join(", ")}
            isDisabled={isDisabled}
            ripple={colors.ripple}
            onPress={onPress}
            layout={{
                minHeight: 64,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                paddingVertical: 8,
                paddingHorizontal: CARD_SIDE,
            }}
        >
            {account ? (
                <LoginAvatar account={account} size={ROW_AVATAR} ringColor={colors.surface} />
            ) : (
                <ProviderCircle provider={provider} size={ROW_AVATAR} />
            )}
            <IdentityText name={name} detail={detail} />
            {isPending && <Loader color={colors.foreground} layout={{ width: LOADER_SIZE, height: LOADER_SIZE }} />}
            {!isPending && status && (
                <StyledText
                    role="hidden"
                    text={status}
                    color={colors.listMuted}
                    fontSize={12}
                    lineHeight={16}
                    maxScale={1.3}
                />
            )}
            {!isPending && action && (
                <View
                    layout={{ paddingVertical: 8, paddingHorizontal: 16 }}
                    style={{ background: colors.purple, cornerRadius: 18 }}
                >
                    <StyledText role="hidden" text={action} weight={700} fontSize={14} lineHeight={20} maxScale={1.3} />
                </View>
            )}
        </Touchable>
    )
}

export default LoginRow
