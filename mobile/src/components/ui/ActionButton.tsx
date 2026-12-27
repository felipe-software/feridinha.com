import { StyledText, Touchable } from "app-controls"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import Icon from "@/components/ui/Icon"
import { colors } from "@/theme/colors"

type Props = { icon: ImageLoader; label: string; onPress: () => void; isPrimary?: boolean }

const ActionButton = ({ icon, label, onPress, isPrimary }: Props) => (
    <Touchable
        role="button"
        label={label}
        ripple={colors.ripple}
        onPress={onPress}
        layout={{
            minHeight: 56,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingHorizontal: 16,
            paddingVertical: 8,
        }}
        style={{ background: isPrimary ? colors.purple : colors.surface, cornerRadius: 28 }}
    >
        <Icon image={icon} size={20} />
        <StyledText
            role="hidden"
            text={label}
            family="system"
            weight={500}
            fontSize={14}
            lineHeight={20}
            tracking={0.1}
            isCentered
            layout={{ flexShrink: 1 }}
        />
    </Touchable>
)

export default ActionButton
