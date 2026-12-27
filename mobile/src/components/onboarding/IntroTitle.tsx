import { Touchable } from "app-controls"
import { View } from "nitro-ui-renderer"
import { useMemo } from "react"
import TitleWord from "@/components/onboarding/TitleWord"
import { useMotion } from "@/hooks/useMotion"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import { fitLines, getTitleWidth } from "@/onboarding/fitTitle"
import { LIFT } from "@/onboarding/introWave"
import { INTRO_TITLE_SHARE } from "@/onboarding/layout"

const OPENING_SCALE = 1.28
const PUSH = { ...LIFT, delay: LIFT.delay - 80 }
const FIRST_KIND = 100
const KIND_DURATION = 450

const KINDS = messages.onboardingSendKinds
const [VERB = "", FILES = ""] = messages.onboardingSend.split(" ")

const fitIntro = (width: number, height: number) => {
    const widest = [...KINDS, FILES].reduce((a, b) => (getTitleWidth(b) > getTitleWidth(a) ? b : a))
    const [verb, kind] = fitLines([VERB, widest], width, height).lines
    return { verb: verb!, size: kind!.size }
}

const IntroTitle = ({ top, height }: { top: number; height: number }) => {
    const { width, height: windowHeight } = useWindowSize()
    const { verb, size } = useMemo(
        () => fitIntro(width * INTRO_TITLE_SHARE, height),
        [height, width],
    )
    const opening = { y: windowHeight / 2 - (top + height / 2), scale: OPENING_SCALE }
    const view = useMotion({ y: 0, scale: 1 }, PUSH, { start: opening })
    return (
        <View
            ref={view}
            layout={{ position: "absolute", top, right: 0, left: 0, height, justifyContent: "center" }}
        >
            <Touchable role="group" label={messages.onboardingSend} layout={{ alignItems: "center" }}>
                <TitleWord line={verb} />
                <View layout={{ alignSelf: "stretch", alignItems: "center", justifyContent: "center" }}>
                    {KINDS.map((text, i) => (
                        <TitleWord
                            key={text}
                            line={{ text, size }}
                            delay={FIRST_KIND + i * KIND_DURATION}
                            isFleeting
                        />
                    ))}
                    <TitleWord line={{ text: FILES, size }} delay={FIRST_KIND + KINDS.length * KIND_DURATION} />
                </View>
            </Touchable>
        </View>
    )
}

export default IntroTitle
