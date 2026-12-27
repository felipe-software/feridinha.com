import { StyledText, Touchable } from "app-controls"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import Icon from "@/components/ui/Icon"
import { colors } from "@/theme/colors"

type Props = { icon: ImageLoader; label: string; onPress: () => void }

const MenuItem = ({ icon, label, onPress }: Props) => (
    <Touchable
        role="button"
        label={label}
        ripple={colors.ripple}
        onPress={onPress}
        layout={{ minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14 }}
    >
        <Icon image={icon} size={22} />
        <StyledText
            role="hidden"
            text={label}
            family="system"
            weight={500}
            fontSize={14}
            lineHeight={20}
            tracking={0.1}
            layout={{ flexShrink: 1 }}
        />
    </Touchable>
)

export default MenuItem
