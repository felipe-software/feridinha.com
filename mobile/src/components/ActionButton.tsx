import { Button, FilledTonalButton, Icon, Spacer, Text } from "@expo/ui/jetpack-compose"
import { defaultMinSize, fillMaxWidth, width } from "@expo/ui/jetpack-compose/modifiers"
import type { ImageSourcePropType } from "react-native"

type Props = {
    icon: ImageSourcePropType
    label: string
    onClick: () => void
    isPrimary?: boolean
}

const ActionButton = ({ icon, label, onClick, isPrimary }: Props) => {
    const Component = isPrimary ? Button : FilledTonalButton
    return (
        <Component
            onClick={onClick}
            contentPadding={{ start: 16, end: 16, top: 8, bottom: 8 }}
            modifiers={[fillMaxWidth(), defaultMinSize({ minHeight: 56 })]}
        >
            <Icon source={icon} size={20} />
            <Spacer modifiers={[width(8)]} />
            <Text style={{ typography: "titleSmall", textAlign: "center" }}>{label}</Text>
        </Component>
    )
}

export default ActionButton
