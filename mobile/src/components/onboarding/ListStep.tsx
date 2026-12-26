import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import GrowingTitle from "@/components/onboarding/GrowingTitle"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import ShareListDemo from "@/components/onboarding/ShareListDemo"
import StepLayout from "@/components/onboarding/StepLayout"
import { useArea } from "@/hooks/useArea"
import { useCycle } from "@/hooks/useCycle"
import { messages } from "@/i18n"
import { HEADER_HEIGHT } from "@/onboarding/layout"
import { listFrames } from "@/onboarding/listLesson"
import { goToStep } from "@/onboarding/step"

const LIST_GAP = 10
const VISIBLE_LIST_HEIGHT = 280

const ListStep = () => {
    const { top } = useSafeAreaInsets()
    const frame = useCycle(listFrames)
    const [titleArea, onTitleLayout] = useArea()
    const listTop = top + HEADER_HEIGHT + LIST_GAP

    return (
        <View className="flex-1" style={{ paddingTop: listTop + VISIBLE_LIST_HEIGHT }}>
            <ShareListDemo frame={frame} top={listTop} />
            <View className="h-18 bg-linear-to-t from-base-dark to-base-dark/0" />
            <StepLayout className="bg-base-dark">
                <View onLayout={onTitleLayout} className="flex-1 justify-end">
                    {titleArea && <GrowingTitle key={frame.title} text={frame.title} maxHeight={titleArea.height} />}
                </View>
                <OnboardingButton label={messages.tryIt} onPress={() => goToStep("practice")} />
            </StepLayout>
        </View>
    )
}

export default ListStep
