import { Image } from "nitro-ui-renderer"
import { useLoadedImage } from "@/hooks/useLoadedImage"
import logo from "@/icons/logo.svg"

const Logo = ({ size }: { size: number }) => (
    <Image image={useLoadedImage(logo)} layout={{ width: size, height: size }} />
)

export default Logo
