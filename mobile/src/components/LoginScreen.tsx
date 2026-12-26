import { Column, Host } from "@expo/ui/jetpack-compose"
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers"
import { useEffect, useState } from "react"
import { BackHandler, Linking, StyleSheet, Text, View } from "react-native"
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
        <View style={styles.screen}>
            <View style={styles.logo}>
                <StatusIcon status="loading" size={168} loaderColors={LOGO_COLORS} />
            </View>
            <Text accessibilityLiveRegion="polite" maxFontSizeMultiplier={1.3} style={styles.title}>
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
            <Text accessibilityRole="link" onPress={() => Linking.openURL(messages.termsUrl)} style={styles.terms}>
                {messages.loginAgreement}
            </Text>
        </View>
    )
}

const styles = StyleSheet.create({
    screen: { flex: 1, gap: 20 },
    logo: { flex: 1, alignItems: "center", justifyContent: "center" },
    title: { color: colors.foreground, fontSize: 28, lineHeight: 34, fontWeight: "700" },
    terms: { color: colors.foreground, fontSize: 12, lineHeight: 16, textAlign: "center", opacity: 0.6 },
})

export default LoginScreen
