import type { ReactNode } from "react"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { BOTTOM_PADDING, HEADER_HEIGHT, ONBOARDING_PADDING } from "@/onboarding/layout"

type Props = { hasHeader?: boolean; className?: string; children: ReactNode }

const StepLayout = ({ hasHeader, className = "", children }: Props) => {
    const { top, bottom } = useSafeAreaInsets()
    return (
        <View
            className={`flex-1 gap-7 ${className}`}
            style={{
                paddingTop: hasHeader ? top + HEADER_HEIGHT : 0,
                paddingBottom: bottom + BOTTOM_PADDING,
                paddingHorizontal: ONBOARDING_PADDING,
            }}
        >
            {children}
        </View>
    )
}

export default StepLayout
