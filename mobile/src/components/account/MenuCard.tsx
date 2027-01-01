import { View } from "nitro-ui-renderer"
import type { ReactNode } from "react"
import { colors } from "@/theme/colors"

export const CARD_SIDE = 14

const MenuCard = ({ children }: { children: ReactNode }) => (
    <View layout={{ paddingVertical: 8, overflow: "hidden" }} style={{ background: colors.surface, cornerRadius: 18 }}>
        {children}
    </View>
)

export default MenuCard
