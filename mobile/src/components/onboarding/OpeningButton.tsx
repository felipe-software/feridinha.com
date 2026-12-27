import { useSafeAreaInsets } from "nitro-ui-renderer"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import Rise from "@/components/onboarding/Rise"
import SwapLabel from "@/components/onboarding/SwapLabel"
import { useIntroSheet } from "@/hooks/useIntroSheet"
import { messages } from "@/i18n"
import { BOTTOM_PADDING, ONBOARDING_PADDING } from "@/onboarding/layout"
import { goToStep } from "@/onboarding/step"

const LIFT_SHARE = 1.65

const OpeningButton = ({ isIntro }: { isIntro: boolean }) => {
    const { bottom } = useSafeAreaInsets()
    const { lift } = useIntroSheet()
    return (
        <Rise
            from={isIntro ? lift * LIFT_SHARE : 0}
            layout={{
                position: "absolute",
                right: ONBOARDING_PADDING,
                bottom: bottom + BOTTOM_PADDING,
                left: ONBOARDING_PADDING,
            }}
        >
            <OnboardingButton
                label={isIntro ? messages.learnToShare : messages.understood}
                onPress={() => goToStep(isIntro ? "button" : "list")}
            >
                <SwapLabel text={messages.learnToShare} isShown={isIntro} hiddenY={-8} />
                <SwapLabel text={messages.understood} isShown={!isIntro} hiddenY={10} />
            </OnboardingButton>
        </Rise>
    )
}

export default OpeningButton
