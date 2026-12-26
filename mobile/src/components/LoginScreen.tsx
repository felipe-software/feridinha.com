import { Column, Host } from "@expo/ui/jetpack-compose"
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers"
import { useEffect, useState } from "react"
import { BackHandler, Linking, Text, View } from "react-native"
import { logIn, type LoginProvider } from "@/auth/login"
import { requestLogin } from "@/auth/loginRequest"
import ActionButton from "@/components/ActionButton"
import StatusIcon from "@/components/StatusIcon"
import { messages } from "@/i18n"
import DiscordIcon from "@/icons/discord.xml"
import GoogleIcon from "@/icons/google.xml"
import TwitchIcon from "@/icons/twitch.xml"
import shareSheet from "@/native/shareSheet"
import { colors, materialTheme } from "@/theme"

const PROVIDERS = [
    { id: "twitch", label: messages.loginWithTwitch, icon: TwitchIcon, color: colors.twitch },
    { id: "google", label: messages.loginWithGoogle, icon: GoogleIcon, color: colors.google },
    { id: "discord", label: messages.loginWithDiscord, icon: DiscordIcon, color: colors.discord },
] as const

const LOGO_COLORS = { bar: colors.twitch, stem: colors.google, hook: colors.discord }

const LoginScreen = ({ link }: { link: string }) => {
    const [hasError, setHasError] = useState(false)

    useEffect(() => {
        const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
            requestLogin()
            return false
        })
        return () => subscription.remove()
    }, [])

    const enter = async (provider: LoginProvider) => {
        setHasError(false)
        try {
            const isLoggedIn = await logIn(provider)
            if (!isLoggedIn) return
            shareSheet.openSheet(link)
            requestLogin()
        } catch {
            setHasError(true)
        }
    }

    return (
        <View className="flex-1 gap-5">
            <View className="flex-1 items-center justify-center">
                <StatusIcon status="loading" size={168} loaderColors={LOGO_COLORS} />
            </View>
            <Text
                accessibilityLiveRegion="polite"
                maxFontSizeMultiplier={1.3}
                className="text-[28px] leading-8.5 font-bold text-foreground"
            >
                {hasError ? messages.loginError : messages.loginTitle}
            </Text>
            <Host matchContents={{ vertical: true }} {...materialTheme}>
                <Column verticalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
                    {PROVIDERS.map(({ id, icon, label, color }) => (
                        <ActionButton
                            key={id}
                            icon={icon}
                            label={label}
                            color={color}
                            contentColor={id === "google" ? colors.baseDark : colors.foreground}
                            onClick={() => enter(id)}
                        />
                    ))}
                </Column>
            </Host>
            <Text
                accessibilityRole="link"
                onPress={() => Linking.openURL(messages.termsUrl)}
                className="text-center text-xs text-foreground opacity-60"
            >
                {messages.loginAgreement}
            </Text>
        </View>
    )
}

export default LoginScreen
