import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import { colors } from "@/theme/colors"

const IdentityText = ({ name, detail }: { name: string; detail: string }) => (
    <View layout={{ flex: 1 }}>
        <StyledText role="hidden" text={name} fontSize={14} lineHeight={20} lines={1} />
        <StyledText role="hidden" text={detail} color={colors.listMuted} fontSize={12} lineHeight={16} />
    </View>
)

export default IdentityText
