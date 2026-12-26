import { View } from "react-native"
import type { LoginProvider } from "@/auth/login"
import ProviderButton from "@/components/onboarding/ProviderButton"
import { messages } from "@/i18n"
import { glyphs } from "@/icons/glyphs"
import { colors } from "@/theme"

const PROVIDERS = [
    { id: "twitch", label: messages.loginWithTwitch, glyph: glyphs.twitch, color: colors.twitch },
    { id: "google", label: messages.loginWithGoogle, glyph: glyphs.google, color: colors.baseDark },
    { id: "discord", label: messages.loginWithDiscord, glyph: glyphs.discord, color: colors.discord },
] as const

const LABELS = PROVIDERS.map(({ label }) => label)

type Props = { pendingProvider?: LoginProvider; onPick: (provider: LoginProvider) => void }

const ProviderButtons = ({ pendingProvider, onPick }: Props) => (
    <View className="gap-2">
        {PROVIDERS.map(({ id, ...provider }) => (
            <ProviderButton
                key={id}
                {...provider}
                siblingLabels={LABELS}
                isPending={pendingProvider === id}
                isDisabled={!!pendingProvider}
                onPress={() => onPick(id)}
            />
        ))}
    </View>
)

export default ProviderButtons
