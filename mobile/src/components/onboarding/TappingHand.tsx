import { Motion } from "app-controls"
import { View, type ViewRef } from "nitro-ui-renderer"
import { useRef } from "react"
import HandGlyph from "@/components/onboarding/HandGlyph"
import TapRing from "@/components/onboarding/TapRing"
import { useLoop } from "@/hooks/useLoop"
import { useMotion } from "@/hooks/useMotion"
import { pressHand } from "@/onboarding/pressHand"
import { EASE } from "@/theme/motion"

const HAND_SIZE = 84
const TIP_X = 30
const LOOP = 1500
const ENTRANCE = { duration: 250, delay: 700, curve: EASE.inOut }
const EXIT = { duration: 150, curve: EASE.inOut }
const PRESSED = pressHand(HAND_SIZE, TIP_X, 0.8)
const RELEASED = pressHand(HAND_SIZE, TIP_X, 1)

const TappingHand = ({ isShown }: { isShown: boolean }) => {
    const view = useMotion({ opacity: isShown ? 1 : 0 }, isShown ? ENTRANCE : EXIT, { start: { opacity: 0 } })
    const ring = useRef<ViewRef>(null)
    const hand = useRef<ViewRef>(null)

    useLoop(LOOP, () => {
        const shownRing = ring.current
        const shownHand = hand.current
        if (!shownRing || !shownHand) return
        Motion.set(shownRing, { opacity: 0, scale: 0.35 })
        Motion.animate(shownRing, { scale: 1.25 }, { duration: 840, delay: 660, curve: EASE.out })
        Motion.animate(shownRing, { opacity: 1 }, { duration: 90, delay: 660, curve: EASE.out }, () =>
            Motion.animate(shownRing, { opacity: 0 }, { duration: 750, curve: EASE.out }),
        )
        Motion.animate(shownHand, PRESSED, { duration: 270, delay: 450, curve: EASE.inOut }, () =>
            Motion.animate(shownHand, RELEASED, { duration: 780, curve: EASE.inOut }),
        )
    })

    return (
        <View
            ref={view}
            isUserInteractionEnabled={false}
            layout={{ position: "absolute", top: 183, left: 169, width: 0, height: 0 }}
        >
            <TapRing ref={ring} />
            <View ref={hand} layout={{ position: "absolute", top: -2, left: -TIP_X }}>
                <HandGlyph size={HAND_SIZE} />
            </View>
        </View>
    )
}

export default TappingHand
