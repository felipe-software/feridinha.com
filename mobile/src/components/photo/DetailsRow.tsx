import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import { colors } from "@/theme/colors"

const TEXT = { fontSize: 16, lineHeight: 24, maxScale: 1.3 }

const DetailsRow = ({ label, value }: { label: string; value: string }) => (
    <View layout={{ flexDirection: "row", justifyContent: "space-between", gap: 16 }}>
        <StyledText {...TEXT} text={label} color={colors.listMuted} />
        <StyledText {...TEXT} text={value} lines={1} ellipsis="middle" isPrivate layout={{ flexShrink: 1 }} />
    </View>
)

export default DetailsRow
