import PixelArt from "@/components/ui/PixelArt"
import { SITE_URL } from "@/config"

export const BADGE_SIZE = 48

type Props = { name: "highlight-sent" | "highlight-picked" }

const HighlightBadge = ({ name }: Props) => <PixelArt uri={`${SITE_URL}/conquistas/${name}.png`} size={BADGE_SIZE} />

export default HighlightBadge
