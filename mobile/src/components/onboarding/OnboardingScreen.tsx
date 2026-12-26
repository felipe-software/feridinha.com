import { useEffect } from "react"
import { BackHandler, Pressable, Text, View } from "react-native"
import Animated, { FadeIn, FadeOut } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import ButtonStep from "@/components/onboarding/ButtonStep"
import ListStep from "@/components/onboarding/ListStep"
import PracticeStep from "@/components/onboarding/PracticeStep"
import { messages } from "@/i18n"
import { HEADER_HEIGHT } from "@/onboarding/layout"
import { closeOnboarding, goToStep, type OnboardingStep } from "@/onboarding/step"

const PREVIOUS_STEPS: Partial<Record<OnboardingStep, OnboardingStep>> = {
    list: "button",
    practice: "list",
    done: "practice",
}

const OnboardingScreen = ({ step }: { step: Exclude<OnboardingStep, "closed"> }) => {
    const { top } = useSafeAreaInsets()
    const previousStep = PREVIOUS_STEPS[step]
    const isDone = step === "done"
    const isPracticing = step === "practice" || isDone

    useEffect(() => {
        const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
            if (!previousStep) return false
            goToStep(previousStep)
            return true
        })
        return () => subscription.remove()
    }, [previousStep])

    return (
        <View className="flex-1 overflow-hidden bg-purple">
            <Animated.View
                key={isPracticing ? "practice" : step}
                entering={FadeIn.duration(320)}
                exiting={FadeOut.duration(320)}
                className="absolute inset-0"
            >
                {step === "button" && <ButtonStep />}
                {step === "list" && <ListStep />}
                {isPracticing && <PracticeStep isDone={isDone} />}
            </Animated.View>
            {!isDone && (
                <Pressable
                    accessibilityRole="button"
                    onPress={closeOnboarding}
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
