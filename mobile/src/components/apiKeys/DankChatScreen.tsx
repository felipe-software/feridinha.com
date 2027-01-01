import { StyledText } from "app-controls"
import { ScrollView, ScrollViewContent, useSafeAreaInsets, View } from "nitro-ui-renderer"
import type { ApiKey } from "@/apiKeys/useApiKeys"
import MenuCard, { CARD_SIDE } from "@/components/account/MenuCard"
import { HIDDEN_SECRET } from "@/components/apiKeys/ApiKeySheet"
import CopyRow from "@/components/apiKeys/CopyRow"
import ScreenHeader from "@/components/ui/ScreenHeader"
import { SITE_URL } from "@/config"
import { messages } from "@/i18n"
import { useBack } from "@/launch/useBack"
import { colors } from "@/theme/colors"

const KEY_NAME = "DankChat"
const KEY_TAG = "dankchat"

type Props = {
    keys: ApiKey[]
    onCreateKey: (name: string, tag: string) => Promise<ApiKey>
    onClose: () => void
}

const DankChatScreen = ({ keys, onCreateKey, onClose }: Props) => {
    const { top, bottom } = useSafeAreaInsets()

    useBack(onClose)

    const getHeader = async () => {
        const key = keys.find(({ tag }) => tag === KEY_TAG) ?? (await onCreateKey(KEY_NAME, KEY_TAG))
        return `token: ${key.secret}`
    }

    return (
        <View layout={{ flex: 1, paddingTop: top }} style={{ background: colors.baseDark }}>
            <ScreenHeader title={messages.useInDankChat} onBack={onClose} />
            <ScrollView showsVerticalScrollIndicator={false} layout={{ flex: 1 }}>
                <ScrollViewContent
                    layout={{ gap: 16, paddingTop: 8, paddingHorizontal: 16, paddingBottom: bottom + 16 }}
                >
                    <StyledText text={messages.dankChatSteps} fontSize={15} lineHeight={22} maxScale={1.3} />
                    <MenuCard>
                        <CopyRow label={messages.uploadUrl} value={`${SITE_URL}/upload`} />
                        <CopyRow label={messages.formField} value="file" />
                        <CopyRow label={messages.headers} value={`token: ${HIDDEN_SECRET}`} getText={getHeader} />
                        <CopyRow label={messages.mediaLink} value="{message}" />
                        <CopyRow label={messages.deletionLink} value="{delete}" />
                    </MenuCard>
                    <StyledText
                        text={messages.dankChatKey}
                        color={colors.listMuted}
                        fontSize={13}
                        lineHeight={20}
                        maxScale={1.3}
                        layout={{ marginHorizontal: CARD_SIDE }}
                    />
                </ScrollViewContent>
            </ScrollView>
        </View>
    )
}

export default DankChatScreen
