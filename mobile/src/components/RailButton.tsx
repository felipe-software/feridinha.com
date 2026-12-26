import { FilledIconButton, Host, Icon } from "@expo/ui/jetpack-compose"
import { size } from "@expo/ui/jetpack-compose/modifiers"
import { Text, View, type ImageSourcePropType } from "react-native"
import { colors, materialTheme } from "@/theme"

type Props = {
    icon: ImageSourcePropType
    label: string
    onClick: () => void
    color?: string
    iconColor?: string
}

const RailButton = ({ icon, label, onClick, color = colors.surface, iconColor = colors.foreground }: Props) => (
    <View className="w-24 items-center gap-1.5">
        <Host matchContents {...materialTheme}>
            <FilledIconButton
                colors={{ containerColor: color, contentColor: iconColor }}
                modifiers={[size(56, 56)]}
                onClick={onClick}
            >
                <Icon source={icon} size={24} contentDescription={label} />
            </FilledIconButton>
        </Host>
        <Text
            importantForAccessibility="no"
            maxFontSizeMultiplier={1.3}
            className="text-center text-xs font-semibold text-foreground text-shadow-[0_0_6px_var(--color-base-dark)]"
        >
            {label}
        </Text>
    </View>
)

export default RailButton
