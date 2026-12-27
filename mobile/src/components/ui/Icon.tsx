import { Image } from "nitro-ui-renderer"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import { useLoadedImage } from "@/hooks/useLoadedImage"
import { colors } from "@/theme/colors"

type Props = { image: ImageLoader; size: number; color?: string }

const Icon = ({ image, size, color = colors.foreground }: Props) => (
    <Image image={useLoadedImage(image)} layout={{ width: size, height: size }} style={{ tintColor: color }} />
)

export default Icon
