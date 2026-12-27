import { Touchable } from "app-controls"
import { useMemo } from "react"
import TitleLine from "@/components/onboarding/TitleLine"
import { useWindowSize } from "@/hooks/useWindowSize"
import { fitTitle } from "@/onboarding/fitTitle"
import { ONBOARDING_PADDING } from "@/onboarding/layout"

const FittedTitle = ({ text, maxHeight }: { text: string; maxHeight: number }) => {
    const { width } = useWindowSize()
    const lines = useMemo(() => fitTitle(text, width - ONBOARDING_PADDING * 2, maxHeight), [maxHeight, text, width])
    return (
        <Touchable role="group" label={text}>
            {lines.map((line) => (
                <TitleLine key={line.text} {...line} />
            ))}
        </Touchable>
    )
}

export default FittedTitle
