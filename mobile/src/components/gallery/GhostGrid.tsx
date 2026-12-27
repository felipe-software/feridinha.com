import { View } from "nitro-ui-renderer"
import { getCellSize, GRID_GAP } from "@/history/gridRows"
import { useWindowSize } from "@/hooks/useWindowSize"
import { colors, fade } from "@/theme/colors"
import { FILL } from "@/theme/layout"

const CELLS = Array.from({ length: 15 }, (_, i) => i)

const GhostGrid = () => {
    const { width } = useWindowSize()
    const size = getCellSize(width)
    return (
        <View isUserInteractionEnabled={false} layout={{ position: "absolute", top: 0, right: 0, left: 0 }}>
            <View layout={{ flexDirection: "row", flexWrap: "wrap", gap: GRID_GAP, marginRight: -GRID_GAP }}>
                {CELLS.map((cell) => (
                    <View key={cell} layout={{ width: size, height: size }} style={{ background: colors.base }} />
                ))}
            </View>
            <View
                layout={FILL}
                style={{ background: { type: "linear-gradient", colors: [fade(colors.baseDark, 0), colors.baseDark] } }}
            />
        </View>
    )
}

export default GhostGrid
