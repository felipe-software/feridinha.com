import { StyledText, Touchable } from "app-controls"
import { View } from "nitro-ui-renderer"
import { CARD_SIDE } from "@/components/account/MenuCard"
import Icon from "@/components/ui/Icon"
import { messages } from "@/i18n"
import arrowIcon from "@/icons/solar/alt-arrow-down-linear.svg"
import { colors } from "@/theme/colors"

const PADDING = { paddingVertical: 12, paddingHorizontal: CARD_SIDE }

type Props = { lockedCount: number; isOpen: boolean; onPress: () => void }

const AchievementsHeader = ({ lockedCount, isOpen, onPress }: Props) => {
    const hasLocked = lockedCount > 0
    const hint = isOpen ? messages.hideLocked : messages.lockedCount(lockedCount)
    const title = (
        <StyledText
            role={hasLocked ? "hidden" : "header"}
            text={messages.achievements}
            weight={800}
            fontSize={18}
            lineHeight={22}
            tracking={-0.4}
            maxScale={1.3}
        />
    )

    if (!hasLocked) return <View layout={PADDING}>{title}</View>

    return (
        <Touchable
            role="button"
            label={`${messages.achievements}, ${hint}`}
            ripple={colors.ripple}
            onPress={onPress}
            layout={{ ...PADDING, flexDirection: "row", alignItems: "center", gap: 12 }}
        >
            <View layout={{ flex: 1, gap: 2 }}>
                {title}
                <StyledText
                    role="hidden"
                    text={hint}
                    color={colors.listMuted}
                    fontSize={13}
                    lineHeight={18}
                    maxScale={1.3}
                />
            </View>
            <View style={{ rotate: isOpen ? 180 : 0 }}>
                <Icon image={arrowIcon} size={22} color={colors.listMuted} />
            </View>
        </Touchable>
    )
}

export default AchievementsHeader
