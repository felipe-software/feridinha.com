import { FilledIconButton, Host, Icon } from "@expo/ui/jetpack-compose"
import { size } from "@expo/ui/jetpack-compose/modifiers"
import { StyleSheet, Text, View, type ImageSourcePropType } from "react-native"
import { colors, materialTheme } from "@/theme"

type Props = {
    icon: ImageSourcePropType
    label: string
    onClick: () => void
    color?: string
    iconColor?: string
}

const RailButton = ({ icon, label, onClick, color = colors.surface, iconColor = colors.foreground }: Props) => (
    <View style={styles.item}>
        <Host matchContents {...materialTheme}>
            <FilledIconButton
                colors={{ containerColor: color, contentColor: iconColor }}
                modifiers={[size(56, 56)]}
                onClick={onClick}
            >
                <Icon source={icon} size={24} contentDescription={label} />
            </FilledIconButton>
        </Host>
        <Text importantForAccessibility="no" maxFontSizeMultiplier={1.3} style={styles.label}>
            {label}
        </Text>
    </View>
)

const styles = StyleSheet.create({
    item: { width: 96, alignItems: "center", gap: 6 },
    label: {
        color: colors.foreground,
        fontSize: 12,
        lineHeight: 16,
        fontWeight: "600",
        textAlign: "center",
        textShadowColor: colors.baseDark,
        textShadowRadius: 6,
    },
})

export default RailButton
