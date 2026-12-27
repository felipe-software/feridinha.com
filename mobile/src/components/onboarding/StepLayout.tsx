import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import type { ReactNode } from "react"
import { BOTTOM_PADDING, HEADER_HEIGHT, ONBOARDING_PADDING } from "@/onboarding/layout"

type Props = { hasHeader?: boolean; background?: string; children: ReactNode }

const StepLayout = ({ hasHeader, background, children }: Props) => {
    const { top, bottom } = useSafeAreaInsets()
    return (
        <View
            layout={{
                flex: 1,
                gap: 28,
                paddingTop: hasHeader ? top + HEADER_HEIGHT : 0,
                paddingHorizontal: ONBOARDING_PADDING,
                paddingBottom: bottom + BOTTOM_PADDING,
            }}
            style={{ background }}
        >
            {children}
        </View>
    )
}

export default StepLayout
