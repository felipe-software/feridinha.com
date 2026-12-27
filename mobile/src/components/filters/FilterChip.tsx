import { StyledText, Touchable, type TouchableView } from "app-controls"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import { useEffect, useRef } from "react"
import Icon from "@/components/ui/Icon"
import { colors, fade } from "@/theme/colors"

export const CHIP_HEIGHT = 40
export const CHIP_ROW_SIDE = 16

const RIPPLE = fade(colors.listMuted, 0.35)

type Props = {
    icon: ImageLoader
    label: string
    isSelected: boolean
    isIconOnly?: boolean
    shouldReveal?: boolean
    onPress: () => void
}

const FilterChip = ({ icon, label, isSelected, isIconOnly, shouldReveal = isSelected, onPress }: Props) => {
    const chip = useRef<TouchableView>(null)
    const color = isSelected ? colors.baseDark : colors.foreground

    useEffect(() => {
        if (!shouldReveal) return
        const frame = requestAnimationFrame(() => chip.current?.scrollIntoView(CHIP_ROW_SIDE))
        return () => cancelAnimationFrame(frame)
    }, [shouldReveal])

    return (
        <Touchable
            ref={chip}
            role="button"
            label={label}
            isSelected={isSelected}
            ripple={RIPPLE}
            onPress={onPress}
            layout={{
                height: CHIP_HEIGHT,
                minWidth: CHIP_HEIGHT,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 7,
                paddingLeft: isIconOnly ? 0 : 12,
                paddingRight: isIconOnly ? 0 : 15,
            }}
            style={{ background: isSelected ? colors.foreground : colors.surface, cornerRadius: CHIP_HEIGHT / 2 }}
        >
            <Icon image={icon} size={20} color={color} />
            {!isIconOnly && (
                <StyledText role="hidden" text={label} color={color} fontSize={14} lineHeight={20} maxScale={1.3} />
            )}
        </Touchable>
    )
}

export default FilterChip
