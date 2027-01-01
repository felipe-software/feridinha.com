import { Touchable } from "app-controls"
import { Device } from "app-device"
import { View } from "nitro-ui-renderer"
import DiscRing from "@/components/onboarding/DiscRing"
import DoneCheck from "@/components/onboarding/DoneCheck"
import TappingHand from "@/components/onboarding/TappingHand"
import TurnIn from "@/components/onboarding/TurnIn"
import Icon from "@/components/ui/Icon"
import Logo from "@/components/ui/Logo"
import { useMotion } from "@/hooks/useMotion"
import { messages } from "@/i18n"
import shareIcon from "@/icons/instagram-share.svg"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"
import { EASE } from "@/theme/motion"

const DISC_SIZE = 270
const DONE_SIZE = 230
const CHOOSING_SIZE = 180
const GLYPH_SIZE = 124
const LOGO_SIZE = 170
const MOVE = { duration: 850, curve: EASE.swoop }
const MOVE_TO_DONE = { ...MOVE, delay: 880 }
const MOVE_TO_CHOOSING = { duration: 600, curve: EASE.swoop }
const FLIGHT = { duration: 320, curve: EASE.in }
const RESTING = { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0 }
const FLOWN = { opacity: 0, x: 70, y: -70, scale: 0.2, rotation: 30 }

type Area = { y: number; height: number }

type Props = {
    isDone: boolean
    isChoosing: boolean
    y: number
    choosingArea?: Area
    doneY?: number
    onPress: () => void
}

const ShareDisc = ({ isDone, isChoosing, y, choosingArea, doneY, onPress }: Props) => {
    const isWaiting = !isDone && !isChoosing

    const getPlace = () => {
        if (isDone && doneY !== undefined) {
            return { target: { y: doneY - y, scale: DONE_SIZE / DISC_SIZE }, timing: MOVE_TO_DONE }
        }
        if (isChoosing && choosingArea) {
            const center = choosingArea.y + choosingArea.height / 2
            const size = Math.min(CHOOSING_SIZE, choosingArea.height)
            return { target: { y: center - y, scale: size / DISC_SIZE }, timing: MOVE_TO_CHOOSING }
        }
        return { target: { y: 0, scale: 1 }, timing: MOVE }
    }

    const place = getPlace()
    const mover = useMotion(place.target, place.timing)
    const glyph = useMotion(isWaiting ? RESTING : FLOWN, FLIGHT)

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
            <View ref={mover} layout={FILL}>
                {isWaiting && !Device.isMotionReduced && (
                    <DiscRing isLooping size={DISC_SIZE} scale={1.22} duration={1500} />
                )}
                {isDone && <DiscRing size={DISC_SIZE} scale={1.9} duration={700} delay={620} />}
                <Touchable
                    role={isDone ? "hidden" : "button"}
                    label={messages.share}
                    isDisabled={!isWaiting}
                    ripple={colors.listTile}
                    onPress={onPress}
                    layout={{ flex: 1, alignItems: "center", justifyContent: "center" }}
                    style={{ background: colors.white, cornerRadius: DISC_SIZE / 2 }}
                >
                    <View ref={glyph}>
                        <Icon image={shareIcon} size={GLYPH_SIZE} color={colors.purple} />
                    </View>
                    <TurnIn isShown={isChoosing && !isDone}>
                        <Logo size={LOGO_SIZE} />
                    </TurnIn>
                </Touchable>
                {isDone && <DoneCheck size={DISC_SIZE} />}
            </View>
            {!isDone && !Device.isMotionReduced && <TappingHand isShown={isWaiting} />}
        </View>
    )
}

export default ShareDisc
