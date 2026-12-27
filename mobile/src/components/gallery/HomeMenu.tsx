import { Motion, Touchable } from "app-controls"
import { Device } from "app-device"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useState } from "react"
import MenuItem from "@/components/gallery/MenuItem"
import { useMotion } from "@/hooks/useMotion"
import { messages } from "@/i18n"
import addIcon from "@/icons/add-circle.svg"
import helpIcon from "@/icons/help.svg"
import pinIcon from "@/icons/pin.svg"
import { useBack } from "@/launch/useBack"
import { goToStep } from "@/onboarding/step"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"
import { EASE } from "@/theme/motion"

const WIDTH = 280
const EDGE = 8
const OPENING = { duration: 160, curve: EASE.out }
const CLOSING = { duration: 100, curve: EASE.in }
const START = { opacity: 0, scale: 0.92, y: -8 }

const TILE_ITEM = { icon: addIcon, label: messages.addTile, onPress: Device.addTile }

const ITEMS = [
    { icon: pinIcon, label: messages.pin, onPress: () => Device.shareText(messages.pinHint) },
    ...(Device.canAddTile ? [TILE_ITEM] : []),
    { icon: helpIcon, label: messages.howToUse, onPress: () => goToStep("button") },
]

const HomeMenu = ({ onClosed }: { onClosed: () => void }) => {
    const { top } = useSafeAreaInsets()
    const [isClosing, setIsClosing] = useState(false)
    const card = useMotion({ opacity: 1, scale: 1, y: 0 }, OPENING, { start: START })

    const close = () => {
        if (isClosing || !card.current) return
        setIsClosing(true)
        Motion.animate(card.current, { opacity: 0 }, CLOSING, onClosed)
    }

    const pick = (action: () => void) => {
        onClosed()
        action()
    }

    useBack(close)

    return (
        <View layout={FILL}>
            <Touchable blocksTouches role="hidden" onPress={close} layout={FILL} />
            <View
                ref={card}
                layout={{
                    position: "absolute",
                    top: top + EDGE,
                    right: EDGE,
                    width: WIDTH,
                    paddingVertical: 8,
                    overflow: "hidden",
                }}
                style={{ background: colors.surface, cornerRadius: 18 }}
            >
                {ITEMS.map(({ icon, label, onPress }) => (
                    <MenuItem key={label} icon={icon} label={label} onPress={() => pick(onPress)} />
                ))}
            </View>
        </View>
    )
}

export default HomeMenu
