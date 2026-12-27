import { StyledText, Touchable } from "app-controls"
import { Device } from "app-device"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { requestLogin } from "@/auth/loginRequest"
import ListStep from "@/components/onboarding/ListStep"
import LoginStep from "@/components/onboarding/LoginStep"
import OpeningPages from "@/components/onboarding/OpeningPages"
import PracticeStep from "@/components/onboarding/PracticeStep"
import CrossFade from "@/components/ui/CrossFade"
import { messages } from "@/i18n"
import { useBack } from "@/launch/useBack"
import { HEADER_HEIGHT } from "@/onboarding/layout"
import { canLeaveLogin, finishLesson, goToStep, type OnboardingStep } from "@/onboarding/step"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"

const FADE = 320

const PREVIOUS_STEPS: Partial<Record<OnboardingStep, OnboardingStep>> = {
    button: "intro",
    list: "button",
    practice: "list",
    done: "practice",
}

const LAYERS: Partial<Record<OnboardingStep, OnboardingStep>> = { button: "intro", done: "practice" }

const leaveApp = () => {
    requestLogin()
    Device.leave()
}

const getBackAction = (step: OnboardingStep, link?: string) => {
    if (link) return leaveApp
    if (step === "login") return canLeaveLogin() ? () => goToStep("closed") : undefined
    const previousStep = PREVIOUS_STEPS[step]
    return previousStep && (() => goToStep(previousStep))
}

type Props = { step: Exclude<OnboardingStep, "closed">; link?: string }

const OnboardingScreen = ({ step, link }: Props) => {
    const { top } = useSafeAreaInsets()
    const isOpening = step === "intro" || step === "button"
    const isDone = step === "done"
    const isPracticing = step === "practice" || isDone
    const hasSkip = !isDone && step !== "login"

    useBack(getBackAction(step, link))

    return (
        <View layout={{ ...FILL, overflow: "hidden" }} style={{ background: colors.purple }}>
            <CrossFade name={LAYERS[step] ?? step} duration={FADE}>
                {isOpening && <OpeningPages isIntro={step === "intro"} />}
                {step === "list" && <ListStep />}
                {isPracticing && <PracticeStep isDone={isDone} />}
                {step === "login" && <LoginStep link={link} />}
            </CrossFade>
            {hasSkip && (
                <Touchable
                    role="button"
                    label={messages.skip}
                    ripple={colors.ripple}
                    onPress={finishLesson}
                    layout={{
                        position: "absolute",
                        top,
                        right: 16,
                        height: HEADER_HEIGHT,
                        justifyContent: "center",
                        paddingHorizontal: 12,
                    }}
                    style={{ cornerRadius: HEADER_HEIGHT / 2 }}
                >
                    <StyledText role="hidden" text={messages.skip} fontSize={15} maxScale={1.3} />
                </Touchable>
            )}
        </View>
    )
}

export default OnboardingScreen
