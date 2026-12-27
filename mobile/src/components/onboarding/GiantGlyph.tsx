import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import TurnIn from "@/components/onboarding/TurnIn"
import Icon from "@/components/ui/Icon"

type Props = { icon: ImageLoader; size: number; isShown: boolean }

const GiantGlyph = ({ icon, size, isShown }: Props) => (
    <TurnIn isShown={isShown}>
        <Icon image={icon} size={size} />
    </TurnIn>
)

export default GiantGlyph
