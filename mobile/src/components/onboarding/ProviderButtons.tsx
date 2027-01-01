import { View } from "nitro-ui-renderer"
import { PROVIDER_IDS, PROVIDERS } from "@/auth/providers"
import type { LoginProvider } from "@/auth/types"
import ProviderButton from "@/components/onboarding/ProviderButton"
import { messages } from "@/i18n"

const LABELS = PROVIDER_IDS.map((id) => messages.loginWith(PROVIDERS[id].name))

type Props = { pendingProvider?: LoginProvider; onPick: (provider: LoginProvider) => void }

const ProviderButtons = ({ pendingProvider, onPick }: Props) => (
    <View layout={{ gap: 8 }}>
        {PROVIDER_IDS.map((id) => (
            <ProviderButton
                key={id}
                icon={PROVIDERS[id].icon}
                color={PROVIDERS[id].color}
                label={messages.loginWith(PROVIDERS[id].name)}
                siblingLabels={LABELS}
                isPending={pendingProvider === id}
                isDisabled={!!pendingProvider}
                onPress={() => onPick(id)}
            />
        ))}
    </View>
)

export default ProviderButtons
