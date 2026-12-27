import { StyledText, Touchable } from "app-controls"
import { View } from "nitro-ui-renderer"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import Icon from "@/components/ui/Icon"
import { colors } from "@/theme/colors"

type Props = {
    icon: ImageLoader
    label: string
    onPress: () => void
    color?: string
    iconColor?: string
}

const RailButton = ({ icon, label, onPress, color = colors.surface, iconColor = colors.foreground }: Props) => (
    <View layout={{ width: 96, alignItems: "center", gap: 6 }}>
        <Touchable
            role="button"
            label={label}
            ripple={colors.ripple}
            onPress={onPress}
            layout={{ width: 56, height: 56, alignItems: "center", justifyContent: "center" }}
            style={{ background: color, cornerRadius: 28 }}
        >
            <Icon image={icon} size={24} color={iconColor} />
        </Touchable>
        <StyledText
            role="hidden"
            text={label}
            family="system"
            fontSize={12}
            lineHeight={16}
            maxScale={1.3}
            isCentered
            shadowColor={colors.baseDark}
        />
    </View>
)

export default RailButton
