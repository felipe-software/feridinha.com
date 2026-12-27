import { View } from "nitro-ui-renderer"
import HandGlyph from "@/components/onboarding/HandGlyph"
import TapRing from "@/components/onboarding/TapRing"
import { useMotion } from "@/hooks/useMotion"
import { pressHand } from "@/onboarding/pressHand"
import { EASE } from "@/theme/motion"

const HAND_SIZE = 42
const TIP_X = 15
const PRESSED_SCALE = 0.86
const FADE = { duration: 250, curve: EASE.standard }
const MOVE = { duration: 550, curve: EASE.glide }
const DRAG = { duration: 900, curve: EASE.drag }
const PRESS = { duration: 200, curve: EASE.standard }
const RING = { duration: 250, curve: EASE.out }

type Props = { x: number; y: number; isShown: boolean; isPressed: boolean }

const TapHand = ({ x, y, isShown, isPressed }: Props) => {
    const mover = useMotion({ opacity: isShown ? 1 : 0, x, y }, isPressed ? DRAG : MOVE, { fade: FADE })
    const ring = useMotion({ opacity: isPressed ? 1 : 0, scale: isPressed ? 1 : 0.35 }, RING, { fade: PRESS })
    const hand = useMotion(pressHand(HAND_SIZE, TIP_X, isPressed ? PRESSED_SCALE : 1), PRESS)
    return (
        <View ref={mover} layout={{ position: "absolute", top: 0, left: 0, width: 0, height: 0 }}>
            <TapRing ref={ring} />
            <View ref={hand} layout={{ position: "absolute", top: -1, left: -TIP_X }}>
                <HandGlyph size={HAND_SIZE} />
            </View>
        </View>
    )
}

export default TapHand
