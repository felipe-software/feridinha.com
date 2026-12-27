import { Touchable } from "app-controls"
import { useMemo } from "react"
import Entrance from "@/components/onboarding/Entrance"
import TitleLine from "@/components/onboarding/TitleLine"
import { useWindowSize } from "@/hooks/useWindowSize"
import { fitTitle } from "@/onboarding/fitTitle"
import { ONBOARDING_PADDING } from "@/onboarding/layout"

type Props = { text: string; maxHeight: number; delay?: number }

const GrowingTitle = ({ text, maxHeight, delay }: Props) => {
    const { width } = useWindowSize()
    const lines = useMemo(() => fitTitle(text, width - ONBOARDING_PADDING * 2, maxHeight), [maxHeight, text, width])
    return (
        <Entrance delay={delay}>
            <Touchable role="group" label={text}>
                {lines.map((line) => (
                    <TitleLine key={line.text} {...line} />
                ))}
            </Touchable>
        </Entrance>
    )
}

export default GrowingTitle
