import type { MotionTiming } from "app-controls"
import { View, type SharedViewProps } from "nitro-ui-renderer"
import { useMotion } from "@/hooks/useMotion"
import { LIFT } from "@/onboarding/introWave"

type Props = Pick<SharedViewProps, "layout" | "children"> & { from: number; timing?: MotionTiming }

const Rise = ({ from, timing = LIFT, layout, children }: Props) => {
    const view = useMotion({ y: 0 }, timing, { start: { y: from } })
    return (
        <View ref={view} layout={layout}>
            {children}
        </View>
    )
}

export default Rise
