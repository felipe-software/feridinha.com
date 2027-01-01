import { StyledText, Touchable } from "app-controls"
import { View } from "nitro-ui-renderer"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import Icon from "@/components/ui/Icon"
import { colors } from "@/theme/colors"

type Props = { icon?: ImageLoader; label: string; detail?: string; onPress: () => void }

const MenuItem = ({ icon, label, detail, onPress }: Props) => (
    <Touchable
        role="button"
        label={detail ? `${label}, ${detail}` : label}
        ripple={colors.ripple}
        onPress={onPress}
        layout={{ minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14 }}
    >
        {icon && <Icon image={icon} size={22} />}
        <View layout={{ flexShrink: 1 }}>
            <StyledText
                role="hidden"
                text={label}
                family="system"
                weight={500}
                fontSize={14}
                lineHeight={20}
                tracking={0.1}
            />
            {detail && (
                <StyledText
                    role="hidden"
                    text={detail}
                    family="system"
                    color={colors.listMuted}
                    fontSize={12}
                    lineHeight={16}
                />
            )}
        </View>
    </Touchable>
)

export default MenuItem
