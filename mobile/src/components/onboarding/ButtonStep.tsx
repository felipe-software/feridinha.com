import { View } from "nitro-ui-renderer"
import GiantGlyph from "@/components/onboarding/GiantGlyph"
import GrowingTitle from "@/components/onboarding/GrowingTitle"
import NetworkName from "@/components/onboarding/NetworkName"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import StepLayout from "@/components/onboarding/StepLayout"
import { useCycle } from "@/hooks/useCycle"
import { useFrame } from "@/hooks/useFrame"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import instagramShareIcon from "@/icons/instagram-share.svg"
import instagramIcon from "@/icons/instagram.svg"
import redditShareIcon from "@/icons/reddit-share.svg"
import redditIcon from "@/icons/reddit.svg"
import tiktokShareIcon from "@/icons/tiktok-share.svg"
import tiktokIcon from "@/icons/tiktok.svg"
import xShareIcon from "@/icons/x-share.svg"
import xIcon from "@/icons/x.svg"
import { goToStep } from "@/onboarding/step"

const MAX_GLYPH_SIZE = 270
const TITLE_SHARE = 0.44

const NETWORKS = [
    { name: "Instagram", logo: instagramIcon, button: instagramShareIcon, duration: 1500 },
    { name: "TikTok", logo: tiktokIcon, button: tiktokShareIcon, duration: 1500 },
    { name: "X", logo: xIcon, button: xShareIcon, duration: 1500 },
    { name: "Reddit", logo: redditIcon, button: redditShareIcon, duration: 1500 },
]

const ButtonStep = () => {
    const { height } = useWindowSize()
    const current = useCycle(NETWORKS)
    const [stage, stageRef] = useFrame()
    return (
        <>
            <StepLayout hasHeader>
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
                <GrowingTitle text={messages.onboardingButton} maxHeight={height * TITLE_SHARE} />
                <OnboardingButton label={messages.understood} onPress={() => goToStep("list")} />
            </StepLayout>
            <NetworkName key={current.name} name={current.name} logo={current.logo} />
        </>
    )
}

export default ButtonStep
