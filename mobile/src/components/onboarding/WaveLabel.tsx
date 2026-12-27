import { StyledText, Touchable } from "app-controls"
import { View } from "nitro-ui-renderer"
import { useMotion } from "@/hooks/useMotion"
import { getTitleWidth, TITLE_WEIGHT } from "@/onboarding/fitTitle"
import { LIFT, placeOnWave, WAVE } from "@/onboarding/introWave"
import { colors } from "@/theme/colors"
import { EASE } from "@/theme/motion"

const FONT_SIZE = 31
const LETTER_BOX = 40
const FADE = { duration: 400, delay: LIFT.delay + 950, curve: EASE.inOut }

const placeLetters = (text: string) =>
    [...text].map((letter, i) => {
        const before = getTitleWidth(text.slice(0, i))
        const after = getTitleWidth(text.slice(0, i + 1))
        const offset = (before + after - getTitleWidth(text)) / 2
        return { letter, ...placeOnWave(offset * FONT_SIZE) }
    })

const WaveLabel = ({ text, unit }: { text: string; unit: number }) => {
    const view = useMotion({ opacity: 1 }, FADE, { start: { opacity: 0 } })
    const box = LETTER_BOX * unit
    return (
        <View
            ref={view}
            layout={{ position: "absolute", top: 0, right: 0, left: 0, height: (WAVE.above + WAVE.below) * unit }}
        >
            <Touchable role="group" label={text} layout={{ flex: 1 }}>
                {placeLetters(text).map(({ letter, x, y, angle }, i) => (
                    <StyledText
                        key={i}
                        role="hidden"
                        text={letter}
                        color={colors.baseDark}
                        weight={TITLE_WEIGHT}
                        fontSize={FONT_SIZE * unit}
                        lineHeight={box}
                        maxScale={1}
                        lines={1}
                        ellipsis="none"
                        isCentered
                        layout={{
                            position: "absolute",
                            top: (WAVE.above + y) * unit - box / 2,
                            left: x * unit - box / 2,
                            width: box,
                            height: box,
                        }}
                        style={{ rotate: angle }}
                    />
                ))}
            </Touchable>
        </View>
    )
}

export default WaveLabel
