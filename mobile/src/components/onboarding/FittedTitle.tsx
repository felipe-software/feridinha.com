import { Touchable } from "app-controls"
import { useMemo } from "react"
import TitleLine from "@/components/onboarding/TitleLine"
import { useWindowSize } from "@/hooks/useWindowSize"
import { fitTitle } from "@/onboarding/fitTitle"
import { INTRO_TITLE_SHARE, ONBOARDING_PADDING } from "@/onboarding/layout"

type Props = { text: string; maxHeight: number; isCentered?: boolean }

const FittedTitle = ({ text, maxHeight, isCentered }: Props) => {
    const { width } = useWindowSize()
    const maxWidth = isCentered ? width * INTRO_TITLE_SHARE : width - ONBOARDING_PADDING * 2
    const lines = useMemo(() => fitTitle(text, maxWidth, maxHeight), [maxHeight, maxWidth, text])
    return (
        <Touchable role="group" label={text} layout={{ alignItems: isCentered ? "center" : "stretch" }}>
            {lines.map((line) => (
                <TitleLine key={line.text} {...line} isCentered={isCentered} />
            ))}
        </Touchable>
    )
}

export default FittedTitle
