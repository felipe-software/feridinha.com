import { View } from "nitro-ui-renderer"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import ShareTarget from "@/components/onboarding/ShareTarget"
import Icon from "@/components/ui/Icon"
import personIcon from "@/icons/solar/user-bold.svg"
import { colors } from "@/theme/colors"

const BADGE_SIZE = 26

const PersonTarget = ({ app }: { app: ImageLoader }) => (
    <ShareTarget isRound>
        <Icon image={personIcon} size={24} color={colors.listMuted} />
        <View
            layout={{
                position: "absolute",
                right: -4,
                bottom: -4,
                width: BADGE_SIZE,
                height: BADGE_SIZE,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 2,
            }}
            style={{ background: colors.listGlyph, borderColor: colors.list, cornerRadius: BADGE_SIZE / 2 }}
        >
            <Icon image={app} size={12} color={colors.list} />
        </View>
    </ShareTarget>
)

export default PersonTarget
