import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import ContentSheet from "@/components/sheet/ContentSheet"
import SheetTitle from "@/components/sheet/SheetTitle"
import ActionButton from "@/components/ui/ActionButton"
import { messages } from "@/i18n"
import closeIcon from "@/icons/solar/close-linear.svg"

type Props = {
    title: string
    text?: string
    icon: ImageLoader
    label: string
    onConfirm: () => void
    onClosed: () => void
}

const ConfirmSheet = ({ title, text, icon, label, onConfirm, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {(close) => {
            const confirm = () => {
                close()
                onConfirm()
            }
            return (
                <>
                    <SheetTitle text={title} />
                    {text && <StyledText text={text} fontSize={15} lineHeight={22} maxScale={1.3} />}
                    <View layout={{ gap: 8 }}>
                        <ActionButton isPrimary icon={icon} label={label} onPress={confirm} />
                        <ActionButton icon={closeIcon} label={messages.cancel} onPress={close} />
                    </View>
                </>
            )
        }}
    </ContentSheet>
)

export default ConfirmSheet
