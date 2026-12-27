import { Loader, StyledText, Touchable } from "app-controls"
import { View } from "nitro-ui-renderer"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import Icon from "@/components/ui/Icon"
import { colors } from "@/theme/colors"

const HEIGHT = 58
const ICON_SIZE = 22
const TEXT = { weight: 700, fontSize: 17, maxScale: 1.3, lines: 1, color: colors.baseDark } as const

type Props = {
    icon: ImageLoader
    color: string
    label: string
    siblingLabels: string[]
    isPending: boolean
    isDisabled: boolean
    onPress: () => void
}

const ProviderButton = ({ icon, color, label, siblingLabels, isPending, isDisabled, onPress }: Props) => (
    <Touchable
        role="button"
        label={label}
        isDisabled={isDisabled}
        ripple={colors.listTile}
        onPress={onPress}
        layout={{
            height: HEIGHT,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            paddingHorizontal: 24,
        }}
        style={{
            background: colors.foreground,
            cornerRadius: HEIGHT / 2,
            opacity: isDisabled && !isPending ? 0.4 : 1,
        }}
    >
        {isPending ? (
            <Loader color={color} layout={{ width: ICON_SIZE, height: ICON_SIZE }} />
        ) : (
            <Icon image={icon} size={ICON_SIZE} color={color} />
        )}
        <View>
            {siblingLabels.map((sibling) => (
                <StyledText
                    key={sibling}
                    {...TEXT}
                    role="hidden"
                    text={sibling}
                    layout={{ height: 0 }}
                    style={{ opacity: 0 }}
                />
            ))}
            <StyledText {...TEXT} role="hidden" text={label} />
        </View>
    </Touchable>
)

export default ProviderButton
