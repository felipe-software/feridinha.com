import { Share, View } from "react-native"
import Animated, { FadeInDown } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import GrowingTitle from "@/components/onboarding/GrowingTitle"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import ShareDisc from "@/components/onboarding/ShareDisc"
import StepLayout from "@/components/onboarding/StepLayout"
import { useArea } from "@/hooks/useArea"
import { messages } from "@/i18n"
import { PRACTICE_FILE } from "@/onboarding/practiceFile"
import { closeOnboarding } from "@/onboarding/step"

const PRACTICE_TITLE_HEIGHT = 110
const DONE_TITLE_HEIGHT = 154
const DONE_TITLE_DELAY = 1220
const DONE_BUTTON_DELAY = 1340

const sharePracticeFile = () => Share.share({ message: PRACTICE_FILE.url })

const PracticeStep = ({ isDone }: { isDone: boolean }) => {
    const { top } = useSafeAreaInsets()
    const [practiceArea, onPracticeLayout] = useArea()
    const [doneArea, onDoneLayout] = useArea()

    return (
        <>
            <StepLayout hasHeader>
                <Animated.View
                    importantForAccessibility={isDone ? "no-hide-descendants" : "auto"}
                    className="pt-7"
                    style={{
                        opacity: isDone ? 0 : 1,
                        transform: [{ translateY: isDone ? -36 : 0 }],
                        transition: "opacity 300ms ease-in, transform 300ms ease-in",
                    }}
                >
                    <GrowingTitle text={messages.onboardingPractice} maxHeight={PRACTICE_TITLE_HEIGHT} />
                </Animated.View>
                <View onLayout={onPracticeLayout} className="mb-11 flex-1" />
            </StepLayout>
            {isDone && (
                <View className="absolute inset-0" style={{ paddingTop: top }}>
                    <StepLayout>
                        <View onLayout={onDoneLayout} className="flex-1" />
                        <GrowingTitle
                            text={messages.onboardingDone}
                            maxHeight={DONE_TITLE_HEIGHT}
                            delay={DONE_TITLE_DELAY}
                        />
                        <Animated.View entering={FadeInDown.duration(500).delay(DONE_BUTTON_DELAY)}>
                            <OnboardingButton label={messages.start} onPress={closeOnboarding} />
                        </Animated.View>
                    </StepLayout>
                </View>
            )}
            {practiceArea && (
                <ShareDisc
                    isDone={isDone}
                    y={practiceArea.y + practiceArea.height / 2}
                    doneY={doneArea && top + doneArea.y + doneArea.height / 2}
                    onPress={sharePracticeFile}
                />
            )}
        </>
    )
}

export default PracticeStep
