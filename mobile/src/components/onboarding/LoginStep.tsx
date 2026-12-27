import { useState } from "react"
import { Linking, Pressable, Text, useWindowDimensions, View } from "react-native"
import { useReducedMotion } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { requestLogin } from "@/auth/loginRequest"
import { useLogin } from "@/auth/useLogin"
import AnonymousSheet from "@/components/onboarding/AnonymousSheet"
import ClosingCircle from "@/components/onboarding/ClosingCircle"
import GrowingTitle from "@/components/onboarding/GrowingTitle"
import LoginLogo from "@/components/onboarding/LoginLogo"
import ProviderButtons from "@/components/onboarding/ProviderButtons"
import StepLayout from "@/components/onboarding/StepLayout"
import { useArea } from "@/hooks/useArea"
import { messages } from "@/i18n"
import shareSheet from "@/native/shareSheet"
import { finishLogin } from "@/onboarding/step"
import { colors } from "@/theme"

const MAX_LOGO_SIZE = 200
const TITLE_SHARE = 0.26
const TITLE_DELAY = 350

const LoginStep = ({ link }: { link?: string }) => {
    const { top } = useSafeAreaInsets()
    const { height } = useWindowDimensions()
    const isReduced = useReducedMotion()
    const [stage, onStageLayout] = useArea()
    const [isAnonymousSheetShown, setIsAnonymousSheetShown] = useState(false)
    const leave = () => {
        finishLogin()
        requestLogin()
    }
    const { pendingProvider, hasError, enter } = useLogin(() => {
        if (link) shareSheet.openSheet(link)
        leave()
    })
    const isStillPurple = !stage && !isReduced
    const title = hasError ? messages.loginError : messages.onboardingLogin

    return (
        <View className={`flex-1 overflow-hidden ${isStillPurple ? "bg-purple" : "bg-base-dark"}`}>
            {stage && !isReduced && <ClosingCircle y={top + stage.y + stage.height / 2} />}
            <View
                importantForAccessibility={isAnonymousSheetShown ? "no-hide-descendants" : "auto"}
                className="flex-1"
                style={{ paddingTop: top }}
            >
                <StepLayout>
                    <View
                        importantForAccessibility="no-hide-descendants"
                        onLayout={onStageLayout}
                        className="flex-1 items-center justify-center"
                    >
                        {stage && <LoginLogo size={Math.min(MAX_LOGO_SIZE, stage.height)} />}
                    </View>
                    <GrowingTitle
                        key={title}
                        text={title}
                        maxHeight={height * TITLE_SHARE}
                        delay={hasError ? 0 : TITLE_DELAY}
                    />
                    <View>
                        <ProviderButtons pendingProvider={pendingProvider} onPick={enter} />
                        <Pressable
                            accessibilityRole="button"
                            android_ripple={{ color: colors.surface, foreground: true }}
                            disabled={!!pendingProvider}
                            onPress={() => setIsAnonymousSheetShown(true)}
                            className={`my-1.5 h-12 justify-center self-center overflow-hidden rounded-full px-5 ${pendingProvider ? "opacity-40" : ""}`}
                        >
                            <Text
                                maxFontSizeMultiplier={1.3}
                                className="font-sans text-[15px] font-semibold text-foreground"
                            >
                                {messages.continueAnonymously}
                            </Text>
                        </Pressable>
                        <Text
                            accessibilityRole="link"
                            maxFontSizeMultiplier={1.3}
                            onPress={() => Linking.openURL(messages.termsUrl)}
                            className="text-center font-sans text-xs font-semibold text-foreground opacity-60"
                        >
                            {messages.loginAgreement}
                        </Text>
                    </View>
                </StepLayout>
            </View>
            {isAnonymousSheetShown && (
                <AnonymousSheet onAccept={leave} onClosed={() => setIsAnonymousSheetShown(false)} />
            )}
        </View>
    )
}

export default LoginStep
