import { Loader, StyledText, Touchable } from "app-controls"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import Icon from "@/components/ui/Icon"
import { colors } from "@/theme/colors"

const ICON_SIZE = 22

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
            gap: 10,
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
            weight={700}
            fontSize={17}
            lineHeight={22}
            maxScale={1.3}
            isCentered
            layout={{ flexShrink: 1 }}
        />
    </Touchable>
)

export default ActionButton
