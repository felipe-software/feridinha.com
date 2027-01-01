import { StyledText } from "app-controls"
import { Device } from "app-device"
import { ScrollView, ScrollViewContent, useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useState } from "react"
import { getErrorText } from "@/api/VisibleError"
import { linkAccount, setPrimaryAccount, unlinkAccount, type Merge } from "@/auth/linkedAccounts"
import { PROVIDER_IDS, PROVIDERS } from "@/auth/providers"
import type { LoginProvider } from "@/auth/types"
import LoginRow from "@/components/account/LoginRow"
import LoginSheet from "@/components/account/LoginSheet"
import MenuCard, { CARD_SIDE } from "@/components/account/MenuCard"
import MergeForm from "@/components/account/MergeForm"
import ConfirmSheet from "@/components/sheet/ConfirmSheet"
import ContentSheet from "@/components/sheet/ContentSheet"
import ScreenHeader from "@/components/ui/ScreenHeader"
import { useHistory } from "@/history/store"
import { messages } from "@/i18n"
import logoutIcon from "@/icons/solar/logout-2-linear.svg"
import { useBack } from "@/launch/useBack"
import { colors } from "@/theme/colors"

const LoginsScreen = ({ onClose }: { onClose: () => void }) => {
    const { top, bottom } = useSafeAreaInsets()
    const { history } = useHistory()
    const [pendingProvider, setPendingProvider] = useState<LoginProvider>()
    const [openedProvider, setOpenedProvider] = useState<LoginProvider>()
    const [unlinkingProvider, setUnlinkingProvider] = useState<LoginProvider>()
    const [merge, setMerge] = useState<Merge>()
    const accounts = history?.linkedAccounts ?? []
    const openedAccount = accounts.find(({ provider }) => provider === openedProvider)

    useBack(onClose)

    const run = async (provider: LoginProvider, act: () => Promise<unknown>) => {
        setPendingProvider(provider)
        try {
            await act()
        } catch (error) {
            Device.showToast(getErrorText(error))
        } finally {
            setPendingProvider(undefined)
        }
    }

    const link = (provider: LoginProvider) => run(provider, async () => setMerge(await linkAccount(provider)))

    const askToUnlink = (provider: LoginProvider) => {
        setOpenedProvider(undefined)
        setUnlinkingProvider(provider)
    }

    return (
        <>
            <View layout={{ flex: 1, paddingTop: top }} style={{ background: colors.baseDark }}>
                <ScreenHeader title={messages.linkedAccounts} onBack={onClose} />
                <ScrollView showsVerticalScrollIndicator={false} layout={{ flex: 1 }}>
                    <ScrollViewContent
                        layout={{ gap: 16, paddingTop: 8, paddingHorizontal: 16, paddingBottom: bottom + 16 }}
                    >
                        <MenuCard>
                            {PROVIDER_IDS.map((provider) => {
                                const account = accounts.find((linked) => linked.provider === provider)
                                return (
                                    <LoginRow
                                        key={provider}
                                        provider={provider}
                                        account={account}
                                        isPending={pendingProvider === provider}
                                        isDisabled={!!pendingProvider}
                                        onPress={() => (account ? setOpenedProvider(provider) : link(provider))}
                                    />
                                )
                            })}
                        </MenuCard>
                        <StyledText
                            text={messages.linkedAccountsHint}
                            color={colors.listMuted}
                            fontSize={13}
                            lineHeight={20}
                            maxScale={1.3}
                            layout={{ marginHorizontal: CARD_SIDE }}
                        />
                    </ScrollViewContent>
                </ScrollView>
            </View>
            {openedAccount && (
                <LoginSheet
                    account={openedAccount}
                    isOnlyLogin={accounts.length === 1}
                    onUseProfile={() => run(openedAccount.provider, () => setPrimaryAccount(openedAccount.provider))}
                    onUnlink={() => askToUnlink(openedAccount.provider)}
                    onClosed={() => setOpenedProvider(undefined)}
                />
            )}
            {unlinkingProvider && (
                <ConfirmSheet
                    title={messages.unlinkTitle(PROVIDERS[unlinkingProvider].name)}
                    text={messages.unlinkWarning}
                    icon={logoutIcon}
                    label={messages.unlink}
                    onConfirm={() => run(unlinkingProvider, () => unlinkAccount(unlinkingProvider))}
                    onClosed={() => setUnlinkingProvider(undefined)}
                />
            )}
            {merge && (
                <ContentSheet onClosed={() => setMerge(undefined)}>
                    {(close) => <MergeForm merge={merge} onClose={close} />}
                </ContentSheet>
            )}
        </>
    )
}

export default LoginsScreen
