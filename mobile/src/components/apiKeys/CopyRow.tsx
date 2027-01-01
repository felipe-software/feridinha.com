import { StyledText } from "app-controls"
import { Device } from "app-device"
import { View } from "nitro-ui-renderer"
import { useState } from "react"
import { getErrorText } from "@/api/VisibleError"
import { CARD_SIDE } from "@/components/account/MenuCard"
import GlyphButton from "@/components/ui/GlyphButton"
import { useCopied } from "@/hooks/useCopied"
import { messages } from "@/i18n"
import checkIcon from "@/icons/solar/check-linear.svg"
import copyIcon from "@/icons/solar/copy-linear.svg"
import { colors } from "@/theme/colors"

type Props = { label: string; value: string; getText?: () => Promise<string> }

const CopyRow = ({ label, value, getText = async () => value }: Props) => {
    const { isCopied, copy } = useCopied()
    const [isPending, setIsPending] = useState(false)

    const copyValue = async () => {
        setIsPending(true)
        try {
            copy(await getText())
        } catch (error) {
            Device.showToast(getErrorText(error))
        } finally {
            setIsPending(false)
        }
    }

    return (
        <View
            layout={{
                minHeight: 60,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                paddingRight: 6,
                paddingLeft: CARD_SIDE,
            }}
        >
            <View layout={{ flex: 1 }}>
                <StyledText text={label} color={colors.listMuted} fontSize={12} lineHeight={16} />
                <StyledText text={value} fontSize={14} lineHeight={20} lines={1} />
            </View>
            <GlyphButton
                icon={isCopied ? checkIcon : copyIcon}
                label={isCopied ? messages.copied : `${messages.copy}, ${label}`}
                isLoading={isPending}
                color={isCopied ? colors.purple : undefined}
                onPress={copyValue}
            />
        </View>
    )
}

export default CopyRow
