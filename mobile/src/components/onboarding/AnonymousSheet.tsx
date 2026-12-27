import { Text, View } from "react-native"
import ContentSheet from "@/components/ContentSheet"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import { messages } from "@/i18n"

const MAX_FONT_SCALE = 1.3
const WARNINGS = [messages.anonymousLimit, messages.anonymousHistory, messages.anonymousTransfer]

type Props = { onAccept: () => void; onClosed: () => void }

const AnonymousSheet = ({ onAccept, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {(close) => (
            <>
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
            </>
        )}
    </ContentSheet>
)

export default AnonymousSheet
