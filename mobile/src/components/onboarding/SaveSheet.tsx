import { Touchable } from "app-controls"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import IntroWave from "@/components/onboarding/IntroWave"
import Rise from "@/components/onboarding/Rise"
import SaveTitle from "@/components/onboarding/SaveTitle"
import WaveLabel from "@/components/onboarding/WaveLabel"
import Icon from "@/components/ui/Icon"
import { useFrame } from "@/hooks/useFrame"
import { useIntroSheet } from "@/hooks/useIntroSheet"
import { messages } from "@/i18n"
import { EDGE, WAVE } from "@/onboarding/introWave"
import { BOTTOM_PADDING, BUTTON_HEIGHT, ONBOARDING_PADDING } from "@/onboarding/layout"
import { NETWORKS } from "@/onboarding/networks"
import { colors } from "@/theme/colors"

const LOGO_SIZE = 34
const TITLE_TOP = 68
const LOGOS_TRAIL = 0.45
const NETWORK_NAMES = NETWORKS.map(({ name }) => name).join(", ")

const SaveSheet = () => {
    const { unit, top, lift } = useIntroSheet()
    const { bottom } = useSafeAreaInsets()
    const [titleArea, titleRef] = useFrame()
    return (
        <Rise
            from={lift}
            layout={{
                position: "absolute",
                top: top - WAVE.above * unit,
                right: 0,
                bottom: EDGE.overlap,
                left: 0,
            }}
        >
            <View
                layout={{
                    position: "absolute",
                    top: (WAVE.above + WAVE.below) * unit - 1,
                    right: 0,
                    bottom: -EDGE.overlap,
                    left: 0,
                }}
                style={{ background: colors.baseDark }}
            />
            <IntroWave unit={unit} />
            <WaveLabel text={messages.onboardingAlso} unit={unit} />
            <View
                layout={{
                    flex: 1,
                    gap: 24,
                    paddingTop: (WAVE.above + TITLE_TOP) * unit,
                    paddingHorizontal: ONBOARDING_PADDING,
                    paddingBottom: bottom + BOTTOM_PADDING,
                }}
            >
                <View ref={titleRef} layout={{ flex: 1, justifyContent: "center" }}>
                    {titleArea && <SaveTitle maxHeight={titleArea.height} lift={lift} />}
                </View>
                <Rise from={lift * LOGOS_TRAIL}>
                    <Touchable
                        role="group"
                        label={NETWORK_NAMES}
                        layout={{ flexDirection: "row", justifyContent: "center", gap: 24 }}
                    >
                        {NETWORKS.map(({ name, logo }) => (
                            <Icon key={name} image={logo} size={LOGO_SIZE} />
                        ))}
                    </Touchable>
                </Rise>
                <View layout={{ height: BUTTON_HEIGHT }} />
            </View>
        </Rise>
    )
}

export default SaveSheet
