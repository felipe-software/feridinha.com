import { StyledText } from "app-controls"
import { TextInput, View } from "nitro-ui-renderer"
import type { TextInput as TextInputView } from "nitro-ui-renderer/hybrids"
import { useRef, useState } from "react"
import { getErrorText } from "@/api/VisibleError"
import ContentSheet from "@/components/sheet/ContentSheet"
import SheetTitle from "@/components/sheet/SheetTitle"
import ActionButton from "@/components/ui/ActionButton"
import { messages } from "@/i18n"
import checkIcon from "@/icons/solar/check-linear.svg"
import { colors } from "@/theme/colors"

type Props = {
    title: string
    placeholder: string
    defaultValue: string
    maxLength: number
    multiline?: boolean
    saveLabel?: string
    onSave: (text: string) => Promise<void>
    onClosed: () => void
}

const TextSheet = ({
    title,
    placeholder,
    defaultValue,
    maxLength,
    multiline,
    saveLabel = messages.save,
    onSave,
    onClosed,
}: Props) => {
    const input = useRef<TextInputView>(null)
    const [isPending, setIsPending] = useState(false)
    const [errorText, setErrorText] = useState<string>()

    const save = async (close: () => void) => {
        setErrorText(undefined)
        setIsPending(true)
        try {
            await onSave(input.current?.text.trim() ?? "")
            close()
        } catch (error) {
            setErrorText(getErrorText(error))
        } finally {
            setIsPending(false)
        }
    }

    return (
        <ContentSheet onClosed={onClosed}>
            {(close) => (
                <>
                    <SheetTitle text={title} />
                    <View
                        layout={{ paddingHorizontal: 20, paddingVertical: multiline ? 14 : 7 }}
                        style={{ background: colors.surface, cornerRadius: 28 }}
                    >
                        <TextInput
                            ref={input}
                            defaultValue={defaultValue}
                            placeholder={placeholder}
                            multiline={multiline}
                            onBeforeTextChange={({ proposedText }) => proposedText.slice(0, maxLength)}
                            style={{ background: colors.surface }}
                        />
                    </View>
                    {errorText && <StyledText isLive text={errorText} fontSize={15} lineHeight={22} maxScale={1.3} />}
                    <ActionButton
                        isPrimary
                        icon={checkIcon}
                        label={saveLabel}
                        isPending={isPending}
                        onPress={() => save(close)}
                    />
                </>
            )}
        </ContentSheet>
    )
}

export default TextSheet
