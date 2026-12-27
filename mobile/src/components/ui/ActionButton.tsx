import { Loader, StyledText, Touchable } from "app-controls"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import Icon from "@/components/ui/Icon"
import { colors } from "@/theme/colors"

const ICON_SIZE = 20

type Props = { icon: ImageLoader; label: string; onPress: () => void; isPrimary?: boolean; isPending?: boolean }

const ActionButton = ({ icon, label, onPress, isPrimary, isPending = false }: Props) => (
    <Touchable
        role="button"
        label={label}
        isDisabled={isPending}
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
        {isPending ? (
            <Loader color={colors.foreground} layout={{ width: ICON_SIZE, height: ICON_SIZE }} />
        ) : (
            <Icon image={icon} size={ICON_SIZE} />
        )}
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
