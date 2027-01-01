import { StyledText, Touchable } from "app-controls"
import { View } from "nitro-ui-renderer"
import HighlightBadge from "@/components/highlights/HighlightBadge"
import { messages } from "@/i18n"
import { colors } from "@/theme/colors"

const HighlightOffer = ({ onPress }: { onPress: () => void }) => (
    <View layout={{ paddingHorizontal: 16, paddingBottom: 16 }}>
        <Touchable
            role="button"
            label={messages.highlightOffer}
            ripple={colors.ripple}
            onPress={onPress}
            layout={{ flexDirection: "row", alignItems: "center", gap: 8, padding: 14 }}
            style={{ background: colors.surface, cornerRadius: 18 }}
        >
            <HighlightBadge name="highlight-sent" />
            <HighlightBadge name="highlight-picked" />
            <StyledText
                role="hidden"
                text={messages.highlightOffer}
                fontSize={15}
                lineHeight={20}
                maxScale={1.3}
                layout={{ flex: 1, marginLeft: 6 }}
            />
        </Touchable>
    </View>
)

export default HighlightOffer
