import { useState } from "react"
import { Text, useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import BottomSheet from "@/components/BottomSheet"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import { useArea } from "@/hooks/useArea"
import { messages } from "@/i18n"

const BOTTOM_SPACE = 24
const MAX_FONT_SCALE = 1.3
const WARNINGS = [messages.anonymousLimit, messages.anonymousHistory, messages.anonymousTransfer]

type Props = { onAccept: () => void; onClosed: () => void }

const AnonymousSheet = ({ onAccept, onClosed }: Props) => {
    const { top, bottom } = useSafeAreaInsets()
    const { height } = useWindowDimensions()
    const [content, onContentLayout] = useArea()
    const [isOpen, setIsOpen] = useState(true)
    const close = () => setIsOpen(false)

    return (
        <BottomSheet
            isOpen={isOpen}
            height={content?.height ?? 0}
            maxHeight={height - top}
            onCloseRequest={close}
            onClosed={onClosed}
        >
            <View
                accessibilityViewIsModal
                onLayout={onContentLayout}
                className="gap-5.5 px-6 pt-11"
                style={{ paddingBottom: bottom + BOTTOM_SPACE }}
            >
                <Text
                    accessibilityRole="header"
                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                    className="font-sans text-[28px] leading-8.5 font-bold text-foreground"
                >
                    {messages.anonymousTitle}
                </Text>
                <View className="gap-2.5">
                    {WARNINGS.map((warning) => (
                        <View key={warning} className="flex-row gap-3">
                            <View className="mt-2 size-1.75 rounded-full bg-purple" />
                            <Text
                                maxFontSizeMultiplier={MAX_FONT_SCALE}
                                textBreakStrategy="balanced"
                                className="flex-1 font-sans text-base leading-5.75 font-semibold text-foreground opacity-80"
                            >
                                {warning}
                            </Text>
                        </View>
                    ))}
                </View>
                <View className="gap-2">
                    <OnboardingButton tone="purple" label={messages.login} onPress={close} />
                    <OnboardingButton tone="quiet" label={messages.continueAnonymously} onPress={onAccept} />
                </View>
            </View>
        </BottomSheet>
    )
}

export default AnonymousSheet
