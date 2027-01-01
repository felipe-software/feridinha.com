import { Picture } from "app-media"
import { View } from "nitro-ui-renderer"
import Icon from "@/components/ui/Icon"
import personIcon from "@/icons/solar/user-bold.svg"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"

const ICON_SHARE = 0.4

export const AVATAR_SIZE = 76

const Avatar = ({ image, size = AVATAR_SIZE }: { image?: string; size?: number }) => (
    <View
        layout={{
            width: size,
            height: size,
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
        }}
        style={{ background: colors.surface, cornerRadius: size / 2 }}
    >
        <Icon image={personIcon} size={Math.round(size * ICON_SHARE)} />
        {image && <Picture uri={image} layout={FILL} />}
    </View>
)

export default Avatar
