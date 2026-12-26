import { useWindowDimensions, View } from "react-native"
import GiantGlyph from "@/components/onboarding/GiantGlyph"
import GrowingTitle from "@/components/onboarding/GrowingTitle"
import NetworkName from "@/components/onboarding/NetworkName"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import StepLayout from "@/components/onboarding/StepLayout"
import { useArea } from "@/hooks/useArea"
import { useCycle } from "@/hooks/useCycle"
import { messages } from "@/i18n"
import { glyphs } from "@/icons/glyphs"
import { goToStep } from "@/onboarding/step"

const MAX_GLYPH_SIZE = 270
const TITLE_SHARE = 0.44

const NETWORKS = [
    { name: "Instagram", logo: glyphs.instagram, button: glyphs.instagramShare, duration: 1500 },
    { name: "TikTok", logo: glyphs.tiktok, button: glyphs.tiktokShare, duration: 1500 },
    { name: "X", logo: glyphs.x, button: glyphs.xShare, duration: 1500 },
    { name: "Reddit", logo: glyphs.reddit, button: glyphs.redditShare, duration: 1500 },
]

const ButtonStep = () => {
    const { height } = useWindowDimensions()
    const current = useCycle(NETWORKS)
    const [stage, onStageLayout] = useArea()
    return (
        <>
            <StepLayout hasHeader>
                <View
                    importantForAccessibility="no-hide-descendants"
                    onLayout={onStageLayout}
                    className="flex-1 items-center justify-center"
                >
                    {stage &&
                        NETWORKS.map(({ name, button }) => (
                            <GiantGlyph
                                key={name}
                                shape={button}
                                size={Math.min(MAX_GLYPH_SIZE, stage.height)}
                                isShown={name === current.name}
                            />
                        ))}
                </View>
                <GrowingTitle text={messages.onboardingButton} maxHeight={height * TITLE_SHARE} />
                <OnboardingButton label={messages.understood} onPress={() => goToStep("list")} />
            </StepLayout>
            <NetworkName key={current.name} name={current.name} logo={current.logo} />
        </>
    )
}

export default ButtonStep
