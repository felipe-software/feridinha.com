import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import GrowingTitle from "@/components/onboarding/GrowingTitle"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import ShareListDemo from "@/components/onboarding/ShareListDemo"
import StepLayout from "@/components/onboarding/StepLayout"
import { useCycle } from "@/hooks/useCycle"
import { useFrame } from "@/hooks/useFrame"
import { messages } from "@/i18n"
import { HEADER_HEIGHT } from "@/onboarding/layout"
import { listFrames } from "@/onboarding/listLesson"
import { goToStep } from "@/onboarding/step"
import { colors, fade } from "@/theme/colors"

const LIST_GAP = 10
const VISIBLE_LIST_HEIGHT = 280

const ListStep = () => {
    const { top } = useSafeAreaInsets()
    const [frame] = useCycle(listFrames)
    const [titleArea, titleRef] = useFrame()
    const listTop = top + HEADER_HEIGHT + LIST_GAP

    return (
        <View layout={{ flex: 1, paddingTop: listTop + VISIBLE_LIST_HEIGHT }}>
            <ShareListDemo frame={frame} top={listTop} />
            <View
                layout={{ height: 72 }}
                style={{ background: { type: "linear-gradient", colors: [fade(colors.baseDark, 0), colors.baseDark] } }}
            />
            <StepLayout background={colors.baseDark}>
                <View ref={titleRef} layout={{ flex: 1, justifyContent: "flex-end" }}>
                    {titleArea && <GrowingTitle key={frame.title} text={frame.title} maxHeight={titleArea.height} />}
                </View>
                <OnboardingButton label={messages.tryIt} onPress={() => goToStep("practice")} />
            </StepLayout>
        </View>
    )
}

export default ListStep
