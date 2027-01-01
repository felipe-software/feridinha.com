import { Loader, Touchable } from "app-controls"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import Icon from "@/components/ui/Icon"
import { colors } from "@/theme/colors"

const ICON_SIZE = 24

type Props = {
    icon: ImageLoader
    label: string
    onPress: () => void
    isLoading?: boolean
    isDisabled?: boolean
    color?: string
}

const GlyphButton = ({ icon, label, onPress, isLoading, isDisabled, color }: Props) => (
    <Touchable
        role="button"
        label={label}
        isDisabled={isLoading || isDisabled}
        ripple={colors.listGlyph}
        onPress={onPress}
        layout={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}
        style={{ background: color, cornerRadius: 24 }}
    >
        {isLoading ? (
            <Loader color={colors.foreground} layout={{ width: ICON_SIZE, height: ICON_SIZE }} />
        ) : (
            <Icon image={icon} size={ICON_SIZE} />
        )}
    </Touchable>
)

export default GlyphButton
