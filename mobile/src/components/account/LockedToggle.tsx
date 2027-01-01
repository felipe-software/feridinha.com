import { StyledText, Touchable } from "app-controls"
import { View } from "nitro-ui-renderer"
import Icon from "@/components/ui/Icon"
import { messages } from "@/i18n"
import arrowIcon from "@/icons/solar/alt-arrow-down-linear.svg"
import { colors } from "@/theme/colors"

type Props = { count: number; isOpen: boolean; onPress: () => void }

const LockedToggle = ({ count, isOpen, onPress }: Props) => {
    const label = isOpen ? messages.hideLocked : messages.lockedCount(count)
    return (
        <Touchable
            role="button"
            label={label}
            ripple={colors.ripple}
            onPress={onPress}
            layout={{ minHeight: 52, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16 }}
            style={{ background: colors.surface, cornerRadius: 18 }}
        >
            <StyledText role="hidden" text={label} fontSize={15} lineHeight={20} maxScale={1.3} layout={{ flex: 1 }} />
            <View style={{ rotate: isOpen ? 180 : 0 }}>
                <Icon image={arrowIcon} size={22} color={colors.listMuted} />
            </View>
        </Touchable>
    )
}

export default LockedToggle
