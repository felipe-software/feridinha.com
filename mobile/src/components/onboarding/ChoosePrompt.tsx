import { useSafeAreaInsets, View, type ViewRef } from "nitro-ui-renderer"
import type { RefCallback } from "react"
import GrowingTitle from "@/components/onboarding/GrowingTitle"
import LeavingTitle from "@/components/onboarding/LeavingTitle"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import { HEADER_HEIGHT, ONBOARDING_PADDING, PRACTICE_TITLE_TOP } from "@/onboarding/layout"

const SHARE_LIST_TOP = 0.53
const TITLE_SHARE = 0.18
const TITLE_DELAY = 280

type Props = { isGone: boolean; discRef: RefCallback<ViewRef> }

const ChoosePrompt = ({ isGone, discRef }: Props) => {
    const { height } = useWindowSize()
    const { top } = useSafeAreaInsets()
    return (
        <View
            isUserInteractionEnabled={false}
            layout={{
                position: "absolute",
                top: 0,
                right: 0,
                left: 0,
                height: height * SHARE_LIST_TOP,
                gap: 16,
                paddingTop: top + HEADER_HEIGHT + PRACTICE_TITLE_TOP,
                paddingHorizontal: ONBOARDING_PADDING,
                paddingBottom: 12,
            }}
        >
            <LeavingTitle isGone={isGone}>
                <GrowingTitle text={messages.onboardingChoose} maxHeight={height * TITLE_SHARE} delay={TITLE_DELAY} />
            </LeavingTitle>
            <View ref={discRef} layout={{ flex: 1 }} />
        </View>
    )
}

export default ChoosePrompt
