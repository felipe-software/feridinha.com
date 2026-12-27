import { StyledText } from "app-controls"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import Entrance from "@/components/onboarding/Entrance"
import Icon from "@/components/ui/Icon"
import { HEADER_HEIGHT, ONBOARDING_PADDING } from "@/onboarding/layout"

type Props = { name: string; logo: ImageLoader; delay?: number }

const NetworkName = ({ name, logo, delay }: Props) => {
    const { top } = useSafeAreaInsets()
    return (
        <View isUserInteractionEnabled={false} layout={{ position: "absolute", top, left: ONBOARDING_PADDING }}>
            <Entrance delay={delay}>
                <View layout={{ height: HEADER_HEIGHT, flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Icon image={logo} size={26} />
                    <StyledText text={name} weight={700} fontSize={18} lineHeight={28} maxScale={1.2} />
                </View>
            </Entrance>
        </View>
    )
}

export default NetworkName
