import { StyledText, Touchable } from "app-controls"
import { View } from "nitro-ui-renderer"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import { CARD_SIDE } from "@/components/account/MenuCard"
import Icon from "@/components/ui/Icon"
import { colors } from "@/theme/colors"

type Props = { icon?: ImageLoader; label: string; detail?: string; value?: string; onPress: () => void }

const MenuItem = ({ icon, label, detail, value, onPress }: Props) => (
    <Touchable
        role="button"
        label={[label, detail, value].filter(Boolean).join(", ")}
        ripple={colors.ripple}
        onPress={onPress}
        layout={{ minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: CARD_SIDE }}
    >
        {icon && <Icon image={icon} size={22} />}
        <View layout={{ flexShrink: value ? 0 : 1 }}>
            <StyledText role="hidden" text={label} fontSize={14} lineHeight={20} />
            {detail && (
                <StyledText role="hidden" text={detail} color={colors.listMuted} fontSize={12} lineHeight={16} />
            )}
        </View>
        {value && (
            <StyledText
                role="hidden"
                text={value}
                color={colors.listMuted}
                fontSize={12}
                lineHeight={16}
                maxScale={1.3}
                lines={1}
                layout={{ flexShrink: 1, marginLeft: "auto" }}
            />
        )}
    </Touchable>
)

export default MenuItem
