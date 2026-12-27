import { View } from "nitro-ui-renderer"
import Logo from "@/components/ui/Logo"
import { useMotion } from "@/hooks/useMotion"
import { EASE } from "@/theme/motion"

const ENTRANCE = { duration: 600, delay: 450, curve: EASE.spring }
const START = { opacity: 0, scale: 0.6 }

const LoginLogo = ({ size }: { size: number }) => {
    const view = useMotion({ opacity: 1, scale: 1 }, ENTRANCE, { start: START })
    return (
        <View ref={view}>
            <Logo size={size} />
        </View>
    )
}

export default LoginLogo
