import { StyledText, Touchable } from "app-controls"
import { useViewSize, View } from "nitro-ui-renderer"
import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import Icon from "@/components/ui/Icon"
import { useMotion } from "@/hooks/useMotion"
import { colors, fade } from "@/theme/colors"

const LOCKED_CONTENT = fade(colors.foreground, 0.5)

type Props = { icon: ImageLoader; label: string; duration: number }

const LockedButton = ({ icon, label, duration }: Props) => {
    const { ref, size } = useViewSize()
    const bar = useMotion({ x: size?.width ?? 0 }, { duration })

    return (
        <Touchable
            ref={ref}
            role="button"
            label={label}
            isDisabled
            layout={{
                minHeight: 56,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                paddingHorizontal: 16,
                paddingVertical: 8,
                overflow: "hidden",
            }}
            style={{ background: colors.baseDark, cornerRadius: 28 }}
        >
            <View
                ref={bar}
                layout={{ position: "absolute", top: 0, bottom: 0, left: "-100%", width: "100%" }}
                style={{ background: colors.surface }}
            />
            <Icon image={icon} size={22} color={LOCKED_CONTENT} />
            <StyledText
                role="hidden"
                text={label}
                color={LOCKED_CONTENT}
                weight={700}
                fontSize={17}
                lineHeight={22}
                maxScale={1.3}
                isCentered
                layout={{ flexShrink: 1 }}
            />
        </Touchable>
    )
}

export default LockedButton
