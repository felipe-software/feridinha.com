import { View } from "nitro-ui-renderer"
import { PROVIDERS } from "@/auth/providers"
import type { LoginProvider } from "@/auth/types"
import Icon from "@/components/ui/Icon"
import { colors } from "@/theme/colors"

const ProviderCircle = ({ provider, size }: { provider: LoginProvider; size: number }) => (
    <View
        layout={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
        style={{ background: colors.baseDark, cornerRadius: size / 2 }}
    >
        <Icon image={PROVIDERS[provider].icon} size={22} />
    </View>
)

export default ProviderCircle
