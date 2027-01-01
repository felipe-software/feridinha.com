import { View } from "nitro-ui-renderer"
import { getHeroHeight, HERO_SPACE } from "@/components/highlights/HighlightCard"
import HighlightOffer from "@/components/highlights/HighlightOffer"
import { useWindowSize } from "@/hooks/useWindowSize"
import { colors } from "@/theme/colors"

const HighlightsGhost = ({ onShowSteps }: { onShowSteps: () => void }) => {
    const { width } = useWindowSize()
    return (
        <View layout={{ gap: HERO_SPACE }}>
            <View layout={{ height: getHeroHeight(width) }} style={{ background: colors.base }} />
            <HighlightOffer onPress={onShowSteps} />
        </View>
    )
}

export default HighlightsGhost
