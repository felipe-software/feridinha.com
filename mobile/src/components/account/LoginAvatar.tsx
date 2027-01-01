import { View } from "nitro-ui-renderer"
import { PROVIDERS } from "@/auth/providers"
import type { LinkedAccount } from "@/auth/types"
import Avatar from "@/components/account/Avatar"
import Icon from "@/components/ui/Icon"
import { colors } from "@/theme/colors"

const BADGE_SHARE = 0.42
const ICON_SHARE = 0.58
const RING = 2

type Props = { account: LinkedAccount; size: number; ringColor: string }

const LoginAvatar = ({ account: { provider, profileImage }, size, ringColor }: Props) => {
    const { icon, color } = PROVIDERS[provider]
    const badge = Math.round(size * BADGE_SHARE)
    const ring = badge + RING * 2

    return (
        <View>
            <Avatar image={profileImage} size={size} />
            <View
                layout={{
                    position: "absolute",
                    right: -RING * 2,
                    bottom: -RING * 2,
                    width: ring,
                    height: ring,
                    alignItems: "center",
                    justifyContent: "center",
                }}
                style={{ background: ringColor, cornerRadius: ring / 2 }}
            >
                <View
                    layout={{ width: badge, height: badge, alignItems: "center", justifyContent: "center" }}
                    style={{ background: colors.foreground, cornerRadius: badge / 2 }}
                >
                    <Icon image={icon} size={Math.round(badge * ICON_SHARE)} color={color} />
                </View>
            </View>
        </View>
    )
}

export default LoginAvatar
