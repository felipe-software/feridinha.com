import { Touchable } from "app-controls"
import { Device } from "app-device"
import { View } from "nitro-ui-renderer"
import DiscRing from "@/components/onboarding/DiscRing"
import DoneCheck from "@/components/onboarding/DoneCheck"
import TappingHand from "@/components/onboarding/TappingHand"
import Icon from "@/components/ui/Icon"
import { useMotion } from "@/hooks/useMotion"
import { messages } from "@/i18n"
import shareIcon from "@/icons/instagram-share.svg"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"
import { EASE } from "@/theme/motion"

const DISC_SIZE = 270
const DONE_SIZE = 230
const GLYPH_SIZE = 124
const MOVE_DELAY = 880
const FLIGHT = { duration: 320, curve: EASE.in }
const RESTING = { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0 }
const FLOWN = { opacity: 0, x: 70, y: -70, scale: 0.2, rotation: 30 }

type Props = { isDone: boolean; y: number; doneY?: number; onPress: () => void }

const ShareDisc = ({ isDone, y, doneY, onPress }: Props) => {
    const isMoved = isDone && doneY !== undefined
    const isHinting = !isDone && !Device.isMotionReduced
    const mover = useMotion(
        { y: isMoved ? doneY - y : 0, scale: isMoved ? DONE_SIZE / DISC_SIZE : 1 },
        { duration: 850, delay: isMoved ? MOVE_DELAY : 0, curve: EASE.swoop },
    )
    const glyph = useMotion(isDone ? FLOWN : RESTING, FLIGHT)

    return (
        <View
            layout={{
                position: "absolute",
                top: y - DISC_SIZE / 2,
                alignSelf: "center",
                width: DISC_SIZE,
                height: DISC_SIZE,
            }}
        >
            {isHinting && <DiscRing isLooping size={DISC_SIZE} scale={1.22} duration={1500} />}
            {isDone && <DiscRing size={DISC_SIZE} scale={1.9} duration={700} delay={620} />}
            <View ref={mover} layout={FILL}>
                <Touchable
                    role={isDone ? "hidden" : "button"}
                    label={messages.share}
                    isDisabled={isDone}
                    ripple={colors.listTile}
                    onPress={onPress}
                    layout={{ flex: 1, alignItems: "center", justifyContent: "center" }}
                    style={{ background: colors.white, cornerRadius: DISC_SIZE / 2 }}
                >
                    <View ref={glyph}>
                        <Icon image={shareIcon} size={GLYPH_SIZE} color={colors.purple} />
                    </View>
                </Touchable>
                {isDone && <DoneCheck size={DISC_SIZE} />}
            </View>
            {isHinting && <TappingHand />}
        </View>
    )
}

export default ShareDisc
