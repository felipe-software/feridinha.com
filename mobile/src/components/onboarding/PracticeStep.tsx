import { Device } from "app-device"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import Entrance from "@/components/onboarding/Entrance"
import GrowingTitle from "@/components/onboarding/GrowingTitle"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import ShareDisc from "@/components/onboarding/ShareDisc"
import StepLayout from "@/components/onboarding/StepLayout"
import { useFrame } from "@/hooks/useFrame"
import { useMotion } from "@/hooks/useMotion"
import { messages } from "@/i18n"
import { PRACTICE_FILE } from "@/onboarding/practiceFile"
import { finishLesson } from "@/onboarding/step"
import { FILL } from "@/theme/layout"
import { EASE } from "@/theme/motion"

const PRACTICE_TITLE_HEIGHT = 110
const DONE_TITLE_HEIGHT = 154
const DONE_TITLE_DELAY = 1220
const DONE_BUTTON_DELAY = 1340
const LEAVING = { duration: 300, curve: EASE.in }

const sharePracticeFile = () => Device.shareText(PRACTICE_FILE.url)

const PracticeStep = ({ isDone }: { isDone: boolean }) => {
    const { top } = useSafeAreaInsets()
    const [practiceArea, practiceRef] = useFrame()
    const [doneArea, doneRef] = useFrame()
    const title = useMotion({ opacity: isDone ? 0 : 1, y: isDone ? -36 : 0 }, LEAVING)

    return (
        <>
            <StepLayout hasHeader>
                <View ref={title} layout={{ paddingTop: 28 }}>
                    <GrowingTitle text={messages.onboardingPractice} maxHeight={PRACTICE_TITLE_HEIGHT} />
                </View>
                <View ref={practiceRef} layout={{ flex: 1, marginBottom: 44 }} />
            </StepLayout>
            {isDone && (
                <View layout={{ ...FILL, paddingTop: top }}>
                    <StepLayout>
                        <View ref={doneRef} layout={{ flex: 1 }} />
                        <GrowingTitle
                            text={messages.onboardingDone}
                            maxHeight={DONE_TITLE_HEIGHT}
                            delay={DONE_TITLE_DELAY}
                        />
                        <Entrance delay={DONE_BUTTON_DELAY}>
                            <OnboardingButton label={messages.start} onPress={finishLesson} />
                        </Entrance>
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
