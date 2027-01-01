import { StyledText } from "app-controls"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import MediaCards from "@/components/gallery/MediaCards"
import { getDockSpace } from "@/components/tabs/TabDock"
import ActionButton from "@/components/ui/ActionButton"
import { messages } from "@/i18n"
import galleryIcon from "@/icons/solar/gallery-bold.svg"
import loginIcon from "@/icons/solar/user-bold.svg"
import { goToStep } from "@/onboarding/step"
import { colors, fade } from "@/theme/colors"

const LoggedOutMessage = ({ onSend }: { onSend: () => void }) => {
    const { top, bottom } = useSafeAreaInsets()
    return (
        <View
            layout={{
                flex: 1,
                gap: 28,
                paddingTop: top,
                paddingHorizontal: 16,
                paddingBottom: getDockSpace(bottom),
            }}
        >
            <View layout={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 32 }}>
                <MediaCards />
                <View layout={{ alignItems: "center", gap: 12 }}>
                    <StyledText
                        role="header"
                        text={messages.loggedOutHistory}
                        weight={800}
                        fontSize={36}
                        lineHeight={38}
                        tracking={-1.6}
                        maxScale={1.2}
                        isBalanced
                        isCentered
                        layout={{ maxWidth: 320 }}
                    />
                    <StyledText
                        text={messages.loggedOutBenefits}
                        color={fade(colors.foreground, 0.8)}
                        fontSize={16}
                        lineHeight={23}
                        maxScale={1.2}
                        isBalanced
                        isCentered
                        layout={{ maxWidth: 280 }}
                    />
                </View>
            </View>
            <View layout={{ gap: 8 }}>
                <ActionButton isPrimary icon={loginIcon} label={messages.login} onPress={() => goToStep("login")} />
                <ActionButton icon={galleryIcon} label={messages.sendAnonymously} onPress={onSend} />
            </View>
        </View>
    )
}

export default LoggedOutMessage
