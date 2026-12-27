import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import IntroTitle from "@/components/onboarding/IntroTitle"
import SaveSheet from "@/components/onboarding/SaveSheet"
import WaveEdge from "@/components/onboarding/WaveEdge"
import { useIntroSheet } from "@/hooks/useIntroSheet"
import { useMotion } from "@/hooks/useMotion"
import { useWindowSize } from "@/hooks/useWindowSize"
import { CLIMB, EDGE } from "@/onboarding/introWave"
import { HEADER_HEIGHT } from "@/onboarding/layout"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"

const WAVE_ROOM = 120
const FADE_OUT = { duration: 180, delay: 180 }
const FADE_IN = { duration: 180, delay: CLIMB.duration - FADE_OUT.duration - FADE_OUT.delay }

type Props = { isGone: boolean; onReturned: () => void }

const IntroStep = ({ isGone, onReturned }: Props) => {
    const { height } = useWindowSize()
    const { top } = useSafeAreaInsets()
    const { unit, top: sheetTop } = useIntroSheet()
    const page = useMotion({ y: isGone ? -height - EDGE.exit * unit : 0 }, CLIMB, {
        onEnd: isGone ? undefined : onReturned,
    })
    const title = useMotion({ opacity: isGone ? 0 : 1 }, isGone ? FADE_OUT : FADE_IN)
    const titleTop = top + HEADER_HEIGHT
    return (
        <View
            ref={page}
            layout={{ position: "absolute", top: 0, right: 0, left: 0, height: height + EDGE.height * unit }}
        >
            <WaveEdge top={height} unit={unit} />
            <View layout={{ height: height + EDGE.overlap, overflow: "hidden" }}>
                <View layout={{ ...FILL, bottom: EDGE.overlap }} style={{ background: colors.purple }} />
                <View ref={title} layout={FILL}>
                    <IntroTitle top={titleTop} height={sheetTop - WAVE_ROOM * unit - titleTop} />
                </View>
                <SaveSheet />
            </View>
        </View>
    )
}

export default IntroStep
