import { useLayoutEffect, useRef } from "react"
import { Text, View, type HostInstance } from "react-native"
import { TITLE_TRACKING, type PhraseWidths } from "@/onboarding/fitTitle"

const RULER_SIZE = 100

type Props = { phrases: string[]; onMeasure: (widths: PhraseWidths) => void }

const TitleRuler = ({ phrases, onMeasure }: Props) => {
    const ruler = useRef<HostInstance>(null)

    useLayoutEffect(() => {
        const rows = Array.from(ruler.current?.children ?? [])
        const widths = rows.map((row, i) => {
            const { width } = row.getBoundingClientRect()
            return [phrases[i]!, width / RULER_SIZE - TITLE_TRACKING] as const
        })
        onMeasure(Object.fromEntries(widths))
    }, [onMeasure, phrases])

    return (
        <View
            ref={ruler}
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            className="absolute w-[4000px] items-start opacity-0"
        >
            {phrases.map((phrase) => (
                <Text
                    key={phrase}
                    allowFontScaling={false}
                    className="font-sans font-extrabold"
                    style={{ fontSize: RULER_SIZE, letterSpacing: RULER_SIZE * TITLE_TRACKING }}
                >
                    {phrase}
                </Text>
            ))}
        </View>
    )
}

export default TitleRuler
