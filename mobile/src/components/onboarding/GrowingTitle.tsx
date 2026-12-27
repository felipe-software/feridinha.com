import { useMemo, useState } from "react"
import { useWindowDimensions } from "react-native"
import Animated, { FadeInDown } from "react-native-reanimated"
import TitleLine from "@/components/onboarding/TitleLine"
import TitleRuler from "@/components/onboarding/TitleRuler"
import { fitTitle, getPhrases, type PhraseWidths } from "@/onboarding/fitTitle"
import { ONBOARDING_PADDING } from "@/onboarding/layout"

type Props = { text: string; maxHeight: number; delay?: number }

const GrowingTitle = ({ text, maxHeight, delay = 0 }: Props) => {
    const { width } = useWindowDimensions()
    const [widths, setWidths] = useState<PhraseWidths>()
    const phrases = useMemo(() => getPhrases(text), [text])

    if (!widths) return <TitleRuler phrases={phrases} onMeasure={setWidths} />

    return (
        <Animated.View
            accessible
            accessibilityLabel={text}
            accessibilityLiveRegion="polite"
            accessibilityRole="header"
            entering={FadeInDown.duration(500).delay(delay)}
        >
            {fitTitle(text, widths, width - ONBOARDING_PADDING * 2, maxHeight).map((line) => (
                <TitleLine key={line.text} {...line} />
            ))}
        </Animated.View>
    )
}

export default GrowingTitle
