import { StyledText, Touchable } from "app-controls"
import { Device } from "app-device"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useState } from "react"
import { requestLogin } from "@/auth/loginRequest"
import { useLogin } from "@/auth/useLogin"
import AccessCodeSheet from "@/components/onboarding/AccessCodeSheet"
import AnonymousSheet from "@/components/onboarding/AnonymousSheet"
import ClosingCircle from "@/components/onboarding/ClosingCircle"
import GrowingTitle from "@/components/onboarding/GrowingTitle"
import LoginLogo from "@/components/onboarding/LoginLogo"
import ProviderButtons from "@/components/onboarding/ProviderButtons"
import StepLayout from "@/components/onboarding/StepLayout"
import { useFrame } from "@/hooks/useFrame"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import { finishLogin } from "@/onboarding/step"
import { colors, fade } from "@/theme/colors"

const MAX_LOGO_SIZE = 200
const TITLE_SHARE = 0.26
const TITLE_DELAY = 350

const LoginStep = ({ link }: { link?: string }) => {
    const { top } = useSafeAreaInsets()
    const { height } = useWindowSize()
    const [stage, stageRef] = useFrame()
    const [sheet, setSheet] = useState<"anonymous" | "code">()

    const leave = () => {
        finishLogin()
        requestLogin()
    }
    const finish = () => {
        if (link) Device.openSheet(link)
        leave()
    }
    const closeSheet = () => setSheet(undefined)
    const { pendingProvider, hasError, enter } = useLogin(finish)
    const title = hasError ? messages.loginError : messages.onboardingLogin

    return (
        <View layout={{ flex: 1, overflow: "hidden" }} style={{ background: colors.baseDark }}>
            {stage && !Device.isMotionReduced && <ClosingCircle y={top + stage.y + stage.height / 2} />}
            <View layout={{ flex: 1, paddingTop: top }}>
                <StepLayout>
                    <View ref={stageRef} layout={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                        {stage && (
                            <LoginLogo
                                size={Math.min(MAX_LOGO_SIZE, stage.height)}
                                onLongPress={() => setSheet("code")}
                            />
                        )}
                    </View>
                    <GrowingTitle
                        key={title}
                        text={title}
                        maxHeight={height * TITLE_SHARE}
                        delay={hasError ? 0 : TITLE_DELAY}
                    />
                    <View>
                        <ProviderButtons pendingProvider={pendingProvider} onPick={enter} />
                        <Touchable
                            role="button"
                            label={messages.continueAnonymously}
                            isDisabled={!!pendingProvider}
                            ripple={colors.surface}
                            onPress={() => setSheet("anonymous")}
                            layout={{
                                height: 48,
                                alignSelf: "center",
                                justifyContent: "center",
                                marginVertical: 6,
                                paddingHorizontal: 20,
                            }}
                            style={{ cornerRadius: 24, opacity: pendingProvider ? 0.4 : 1 }}
                        >
                            <StyledText
                                role="hidden"
                                text={messages.continueAnonymously}
                                fontSize={15}
                                maxScale={1.3}
                            />
                        </Touchable>
                        <Touchable
                            role="button"
                            label={messages.loginAgreement}
                            onPress={() => Device.openUrl(messages.termsUrl)}
                        >
                            <StyledText
                                role="hidden"
                                text={messages.loginAgreement}
                                color={fade(colors.foreground, 0.6)}
                                fontSize={12}
                                lineHeight={16}
                                maxScale={1.3}
                                isCentered
                            />
                        </Touchable>
                    </View>
                </StepLayout>
            </View>
            {sheet === "anonymous" && <AnonymousSheet onAccept={leave} onClosed={closeSheet} />}
            {sheet === "code" && <AccessCodeSheet onLogin={finish} onClosed={closeSheet} />}
        </View>
    )
}

export default LoginStep
