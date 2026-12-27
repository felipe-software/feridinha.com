import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import { colors, fade } from "@/theme/colors"

const DOT_SIZE = 7

const AnonymousWarning = ({ text }: { text: string }) => (
    <View layout={{ flexDirection: "row", gap: 12 }}>
        <View
            layout={{ marginTop: 8, width: DOT_SIZE, height: DOT_SIZE }}
            style={{ background: colors.purple, cornerRadius: DOT_SIZE / 2 }}
        />
        <StyledText
            text={text}
            color={fade(colors.foreground, 0.8)}
            fontSize={16}
            lineHeight={23}
            maxScale={1.3}
            isBalanced
            layout={{ flex: 1 }}
        />
    </View>
)

export default AnonymousWarning
