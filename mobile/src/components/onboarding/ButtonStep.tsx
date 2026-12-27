import { View } from "nitro-ui-renderer"
import FittedTitle from "@/components/onboarding/FittedTitle"
import GiantGlyph from "@/components/onboarding/GiantGlyph"
import NetworkName from "@/components/onboarding/NetworkName"
import Rise from "@/components/onboarding/Rise"
import StepLayout from "@/components/onboarding/StepLayout"
import { useCycle } from "@/hooks/useCycle"
import { useFrame } from "@/hooks/useFrame"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import { CLIMB } from "@/onboarding/introWave"
import { BUTTON_HEIGHT } from "@/onboarding/layout"
import { NETWORKS } from "@/onboarding/networks"

const MAX_GLYPH_SIZE = 270
const TITLE_SHARE = 0.44
const GLYPH_TRAIL = 170
const TITLE_TRAIL = 34
const NAME_DELAY = 750

const ButtonStep = ({ isUncovering }: { isUncovering: boolean }) => {
    const { height } = useWindowSize()
    const [current, turn] = useCycle(NETWORKS, isUncovering ? CLIMB.duration : 0)
    const [stage, stageRef] = useFrame()
    const isFirstName = isUncovering && turn === 0
    return (
        <>
            <StepLayout hasHeader>
                <Rise from={isUncovering ? GLYPH_TRAIL : 0} timing={CLIMB} layout={{ flex: 1 }}>
                    <View ref={stageRef} layout={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                        {stage &&
                            NETWORKS.map(({ name, button }) => (
                                <GiantGlyph
                                    key={name}
                                    icon={button}
                                    size={Math.min(MAX_GLYPH_SIZE, stage.height)}
                                    isShown={name === current.name}
                                />
                            ))}
                    </View>
                </Rise>
                <Rise from={isUncovering ? TITLE_TRAIL : 0} timing={CLIMB}>
                    <FittedTitle text={messages.onboardingButton} maxHeight={height * TITLE_SHARE} />
                </Rise>
                <View layout={{ height: BUTTON_HEIGHT }} />
            </StepLayout>
            <NetworkName
                key={current.name}
                name={current.name}
                logo={current.logo}
                delay={isFirstName ? NAME_DELAY : undefined}
            />
        </>
    )
}

export default ButtonStep
