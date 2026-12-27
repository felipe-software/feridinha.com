import { Image } from "nitro-ui-renderer"
import logo from "@/icons/logo.svg"

const Logo = ({ size }: { size: number }) => <Image image={logo} layout={{ width: size, height: size }} />

export default Logo
