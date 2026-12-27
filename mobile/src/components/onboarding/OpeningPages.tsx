import { useState } from "react"
import ButtonStep from "@/components/onboarding/ButtonStep"
import IntroStep from "@/components/onboarding/IntroStep"
import OpeningButton from "@/components/onboarding/OpeningButton"

const OpeningPages = ({ isIntro }: { isIntro: boolean }) => {
    const [isCovered, setIsCovered] = useState(isIntro)
    const [hasShownIntro, setHasShownIntro] = useState(isIntro)

    if (!isIntro && isCovered) setIsCovered(false)
    if (isIntro && !hasShownIntro) setHasShownIntro(true)

    return (
        <>
            {!isCovered && <ButtonStep isUncovering={hasShownIntro} />}
            <IntroStep isGone={!isIntro} onReturned={() => setIsCovered(true)} />
            <OpeningButton isIntro={isIntro} />
        </>
    )
}

export default OpeningPages
