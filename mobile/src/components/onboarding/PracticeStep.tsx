import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useEffect, useState } from "react"
import ChoosePrompt from "@/components/onboarding/ChoosePrompt"
import Entrance from "@/components/onboarding/Entrance"
import GrowingTitle from "@/components/onboarding/GrowingTitle"
import LeavingTitle from "@/components/onboarding/LeavingTitle"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import ShareDisc from "@/components/onboarding/ShareDisc"
import StepLayout from "@/components/onboarding/StepLayout"
import { useFrame } from "@/hooks/useFrame"
import { messages } from "@/i18n"
import { useResume } from "@/launch/useResume"
import { PRACTICE_TITLE_TOP } from "@/onboarding/layout"
import { sharePracticeFile } from "@/onboarding/practiceFile"
import { finishLesson } from "@/onboarding/step"
import { FILL } from "@/theme/layout"

const PRACTICE_TITLE_HEIGHT = 110
const DONE_TITLE_HEIGHT = 154
const DONE_TITLE_DELAY = 1220
const DONE_BUTTON_DELAY = 1340
const READING_TIME = 1100

const PracticeStep = ({ isDone }: { isDone: boolean }) => {
    const { top } = useSafeAreaInsets()
    const [practiceArea, practiceRef] = useFrame()
    const [choosingArea, choosingRef] = useFrame()
    const [doneArea, doneRef] = useFrame()
    const [isChoosing, setIsChoosing] = useState(false)
    const [hasPrompt, setHasPrompt] = useState(false)

    useResume(() => setIsChoosing(false))

    useEffect(() => {
        if (!isChoosing) return
        const timeout = setTimeout(sharePracticeFile, READING_TIME)
        return () => clearTimeout(timeout)
    }, [isChoosing])

    const startChoosing = () => {
        setHasPrompt(true)
        setIsChoosing(true)
    }

    return (
        <>
            <StepLayout hasHeader>
                <LeavingTitle isGone={isDone || hasPrompt} layout={{ paddingTop: PRACTICE_TITLE_TOP }}>
                    <GrowingTitle text={messages.onboardingPractice} maxHeight={PRACTICE_TITLE_HEIGHT} />
                </LeavingTitle>
                <View ref={practiceRef} layout={{ flex: 1, marginBottom: 44 }} />
            </StepLayout>
            {hasPrompt && <ChoosePrompt isGone={isDone} discRef={choosingRef} />}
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
                    isChoosing={isChoosing}
                    y={practiceArea.y + practiceArea.height / 2}
                    choosingArea={choosingArea}
                    doneY={doneArea && top + doneArea.y + doneArea.height / 2}
                    onPress={startChoosing}
                />
            )}
        </>
    )
}

export default PracticeStep
