import { View } from "nitro-ui-renderer"
import type { LoginProvider } from "@/auth/types"
import ProviderButton from "@/components/onboarding/ProviderButton"
import { messages } from "@/i18n"
import discordIcon from "@/icons/discord.svg"
import googleIcon from "@/icons/google.svg"
import twitchIcon from "@/icons/twitch.svg"
import { colors } from "@/theme/colors"

const PROVIDERS = [
    { id: "twitch", label: messages.loginWithTwitch, icon: twitchIcon, color: colors.twitch },
    { id: "google", label: messages.loginWithGoogle, icon: googleIcon, color: colors.baseDark },
    { id: "discord", label: messages.loginWithDiscord, icon: discordIcon, color: colors.discord },
] as const

const LABELS = PROVIDERS.map(({ label }) => label)

type Props = { pendingProvider?: LoginProvider; onPick: (provider: LoginProvider) => void }

const ProviderButtons = ({ pendingProvider, onPick }: Props) => (
    <View layout={{ gap: 8 }}>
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
