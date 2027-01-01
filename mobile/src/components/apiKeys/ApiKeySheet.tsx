import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import type { ApiKey } from "@/apiKeys/useApiKeys"
import ContentSheet from "@/components/sheet/ContentSheet"
import SheetTitle from "@/components/sheet/SheetTitle"
import ActionButton from "@/components/ui/ActionButton"
import { useCopied } from "@/hooks/useCopied"
import { messages } from "@/i18n"
import checkIcon from "@/icons/solar/check-linear.svg"
import copyIcon from "@/icons/solar/copy-linear.svg"
import trashIcon from "@/icons/solar/trash-bin-minimalistic-linear.svg"
import { colors } from "@/theme/colors"

export const HIDDEN_SECRET = "•".repeat(16)

type Props = { apiKey: ApiKey; onDelete: () => void; onClosed: () => void }

const ApiKeySheet = ({ apiKey: { name, secret }, onDelete, onClosed }: Props) => {
    const { isCopied, copy } = useCopied()

    return (
        <ContentSheet onClosed={onClosed}>
            {() => (
                <>
                    <SheetTitle text={name} />
                    <View
                        layout={{ paddingHorizontal: 20, paddingVertical: 17 }}
                        style={{ background: colors.surface, cornerRadius: 28 }}
                    >
                        <StyledText
                            role="hidden"
                            text={HIDDEN_SECRET}
                            fontSize={16}
                            lineHeight={22}
                            tracking={3}
                            lines={1}
                        />
                    </View>
                    <StyledText text={messages.keyWarning} fontSize={15} lineHeight={22} maxScale={1.3} />
                    <View layout={{ gap: 8 }}>
                        <ActionButton
                            isPrimary
                            icon={isCopied ? checkIcon : copyIcon}
                            label={isCopied ? messages.copied : messages.copyKey}
                            onPress={() => copy(secret)}
                        />
                        <ActionButton icon={trashIcon} label={messages.deleteKey} onPress={onDelete} />
                    </View>
                </>
            )}
        </ContentSheet>
    )
}

export default ApiKeySheet
