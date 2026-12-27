import { View } from "nitro-ui-renderer"
import Icon from "@/components/ui/Icon"
import { useMotion } from "@/hooks/useMotion"
import checkIcon from "@/icons/done-check.svg"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"
import { EASE } from "@/theme/motion"

const ENTRANCE = { duration: 600, delay: 200, curve: EASE.spring }
const START = { scale: 0, rotation: -50 }

const DoneCheck = ({ size }: { size: number }) => {
    const view = useMotion({ scale: 1, rotation: 0 }, ENTRANCE, { start: START })
    return (
        <View ref={view} isUserInteractionEnabled={false} layout={FILL}>
            <Icon image={checkIcon} size={size} color={colors.purple} />
        </View>
    )
}

export default DoneCheck
