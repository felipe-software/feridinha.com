import { View, type SharedViewProps } from "nitro-ui-renderer"
import { useMotion } from "@/hooks/useMotion"
import { EASE } from "@/theme/motion"

const LEAVING = { duration: 300, curve: EASE.in }

type Props = Pick<SharedViewProps, "layout" | "children"> & { isGone: boolean }

const LeavingTitle = ({ isGone, layout, children }: Props) => {
    const view = useMotion({ opacity: isGone ? 0 : 1, y: isGone ? -36 : 0 }, LEAVING)
    return (
        <View ref={view} layout={layout}>
            {children}
        </View>
    )
}

export default LeavingTitle
