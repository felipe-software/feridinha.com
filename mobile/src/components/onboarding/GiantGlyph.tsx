import { View } from "nitro-ui-renderer"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import Icon from "@/components/ui/Icon"
import { useMotion } from "@/hooks/useMotion"
import { EASE } from "@/theme/motion"

const TURN = { duration: 500, curve: EASE.spring }
const FADE = { duration: 350, curve: EASE.standard }

type Props = { icon: ImageLoader; size: number; isShown: boolean }

const GiantGlyph = ({ icon, size, isShown }: Props) => {
    const target = isShown ? { opacity: 1, scale: 1, rotation: 0 } : { opacity: 0, scale: 0.5, rotation: -40 }
    const view = useMotion(target, TURN, { fade: FADE })
    return (
        <View ref={view} layout={{ position: "absolute" }}>
            <Icon image={icon} size={size} />
        </View>
    )
}

export default GiantGlyph
