import { Touchable } from "app-controls"
import { useMemo } from "react"
import Rise from "@/components/onboarding/Rise"
import TitleLine from "@/components/onboarding/TitleLine"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import { fitTitle } from "@/onboarding/fitTitle"
import { INTRO_TITLE_SHARE } from "@/onboarding/layout"

const LINE_TRAIL = 0.2

const SaveTitle = ({ maxHeight, lift }: { maxHeight: number; lift: number }) => {
    const { width } = useWindowSize()
    const lines = useMemo(
        () => fitTitle(messages.onboardingSave, width * INTRO_TITLE_SHARE, maxHeight),
        [maxHeight, width],
    )
    return (
        <Touchable role="group" label={messages.onboardingSave} layout={{ alignItems: "center" }}>
            {lines.map((line, i) => (
                <Rise key={line.text} from={lift * LINE_TRAIL * i}>
                    <TitleLine {...line} isCentered />
                </Rise>
            ))}
        </Touchable>
    )
}

export default SaveTitle
