import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import type { ReactNode } from "react"
import { BADGE_SIZE } from "@/components/highlights/HighlightBadge"
import { colors } from "@/theme/colors"

type Props = { title: string; text: string; children: ReactNode }

const HighlightStep = ({ title, text, children }: Props) => (
    <View layout={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <View layout={{ width: BADGE_SIZE, height: BADGE_SIZE, alignItems: "center", justifyContent: "center" }}>
            {children}
        </View>
        <View layout={{ flex: 1, gap: 2 }}>
            <StyledText text={title} weight={700} fontSize={16} lineHeight={22} maxScale={1.3} />
            <StyledText text={text} color={colors.listMuted} fontSize={14} lineHeight={20} maxScale={1.3} />
        </View>
    </View>
)

export default HighlightStep
