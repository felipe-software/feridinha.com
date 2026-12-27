import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import type { ReactNode } from "react"
import { colors } from "@/theme/colors"

export const TARGET_SIZE = 56
export const TARGET_WIDTH = 76
export const TARGET_HEIGHT = 80
const TILE_RADIUS = 20

type Props = {
    background?: string
    borderColor?: string
    isRound?: boolean
    label?: string
    children: ReactNode
}

const ShareTarget = ({ background = colors.listTile, borderColor, isRound, label, children }: Props) => (
    <View layout={{ width: TARGET_WIDTH, height: TARGET_HEIGHT, alignItems: "center" }}>
        <View
            layout={{
                width: TARGET_SIZE,
                height: TARGET_SIZE,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: borderColor ? 2 : 0,
            }}
            style={{ background, borderColor, cornerRadius: isRound ? TARGET_SIZE / 2 : TILE_RADIUS }}
        >
            {children}
        </View>
        {label ? (
            <StyledText
                text={label}
                color={colors.listText}
                weight={700}
                fontSize={12.5}
                lineHeight={16}
                maxScale={1}
                lines={1}
                layout={{ marginTop: 6 }}
            />
        ) : (
            <View
                layout={{ marginTop: 8, width: 36, height: 7 }}
                style={{ background: colors.listTile, cornerRadius: 3.5 }}
            />
        )}
    </View>
)

export default ShareTarget
