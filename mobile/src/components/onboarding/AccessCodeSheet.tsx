import { StyledText } from "app-controls"
import { TextInput, View } from "nitro-ui-renderer"
import type { TextInput as TextInputView } from "nitro-ui-renderer/hybrids"
import { useEffect, useRef, useState } from "react"
import { logInWithCode } from "@/auth/login"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import ContentSheet from "@/components/sheet/ContentSheet"
import SheetTitle from "@/components/sheet/SheetTitle"
import { messages } from "@/i18n"
import { colors } from "@/theme/colors"

const FIELD_HEIGHT = 58

type Props = { onLogin: () => void; onClosed: () => void }

const AccessCodeSheet = ({ onLogin, onClosed }: Props) => {
    const input = useRef<TextInputView>(null)
    const [isPending, setIsPending] = useState(false)
    const [hasError, setHasError] = useState(false)

    useEffect(() => {
        const field = input.current
        field?.focus()
        return () => {
            field?.blur()
        }
    }, [])

    const enter = async () => {
        const code = input.current?.text.trim()
        if (!code || isPending) return
        setHasError(false)
        setIsPending(true)
        try {
            await logInWithCode(code)
            onLogin()
        } catch {
            setHasError(true)
        } finally {
            setIsPending(false)
        }
    }

    return (
        <ContentSheet onClosed={onClosed}>
            {() => (
                <>
                    <SheetTitle text={messages.accessCode} />
                    <View
                        layout={{ height: FIELD_HEIGHT, justifyContent: "center", paddingHorizontal: 20 }}
                        style={{ background: colors.surface, cornerRadius: FIELD_HEIGHT / 2 }}
                    >
                        <TextInput ref={input} placeholder={messages.accessCode} style={{ background: colors.surface }} />
                    </View>
                    {hasError && <StyledText isLive text={messages.accessCodeError} fontSize={15} maxScale={1.3} />}
                    <OnboardingButton tone="purple" label={messages.enter} isPending={isPending} onPress={enter} />
                </>
            )}
        </ContentSheet>
    )
}

export default AccessCodeSheet
