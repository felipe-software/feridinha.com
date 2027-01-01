import { Picture } from "app-media"
import { View } from "nitro-ui-renderer"
import Icon from "@/components/ui/Icon"
import personIcon from "@/icons/solar/user-bold.svg"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"

const AVATAR_SIZE = 76

const Avatar = ({ image }: { image?: string }) => (
    <View
        layout={{
            width: AVATAR_SIZE,
            height: AVATAR_SIZE,
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
        }}
        style={{ background: colors.surface, cornerRadius: AVATAR_SIZE / 2 }}
    >
        <Icon image={personIcon} size={30} />
        {image && <Picture uri={image} layout={FILL} />}
    </View>
)

export default Avatar
