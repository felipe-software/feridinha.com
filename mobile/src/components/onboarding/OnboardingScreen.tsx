import { useEffect } from "react"
import { BackHandler, Pressable, Text, View } from "react-native"
import Animated, { FadeIn, FadeOut } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { requestLogin } from "@/auth/loginRequest"
import ButtonStep from "@/components/onboarding/ButtonStep"
import ListStep from "@/components/onboarding/ListStep"
import LoginStep from "@/components/onboarding/LoginStep"
import PracticeStep from "@/components/onboarding/PracticeStep"
import { messages } from "@/i18n"
import { HEADER_HEIGHT } from "@/onboarding/layout"
import { finishLesson, goToStep, leaveLogin, type OnboardingStep } from "@/onboarding/step"

const PREVIOUS_STEPS: Partial<Record<OnboardingStep, OnboardingStep>> = {
    list: "button",
    practice: "list",
    done: "practice",
}

type Props = { step: Exclude<OnboardingStep, "closed">; link?: string }

const OnboardingScreen = ({ step, link }: Props) => {
    const { top } = useSafeAreaInsets()
    const previousStep = PREVIOUS_STEPS[step]
    const isDone = step === "done"
    const isPracticing = step === "practice" || isDone
    const hasSkip = !isDone && step !== "login"

    useEffect(() => {
        const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
            if (link) {
                requestLogin()
                return false
            }
            if (step === "login") return leaveLogin()
            if (!previousStep) return false
            goToStep(previousStep)
            return true
        })
        return () => subscription.remove()
    }, [link, previousStep, step])

    return (
        <View className="flex-1 overflow-hidden bg-purple">
            <Animated.View
                needsOffscreenAlphaCompositing
                key={isPracticing ? "practice" : step}
                entering={FadeIn.duration(320)}
                exiting={FadeOut.duration(320)}
                className="absolute inset-0"
            >
                {step === "button" && <ButtonStep />}
                {step === "list" && <ListStep />}
                {isPracticing && <PracticeStep isDone={isDone} />}
                {step === "login" && <LoginStep link={link} />}
            </Animated.View>
            {hasSkip && (
                <Pressable
                    accessibilityRole="button"
                    onPress={finishLesson}
                    className="absolute right-4 justify-center px-3"
                    style={{ top, height: HEADER_HEIGHT }}
                >
                    <Text maxFontSizeMultiplier={1.3} className="font-sans text-[15px] font-semibold text-foreground">
                        {messages.skip}
                    </Text>
                </Pressable>
            )}
        </View>
    )
}

export default OnboardingScreen
