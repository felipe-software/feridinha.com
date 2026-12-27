import { Thumb } from "app-media"
import { View } from "nitro-ui-renderer"
import SendingCell from "@/components/gallery/SendingCell"
import { getCellKey, GRID_GAP, type GridRows } from "@/history/gridRows"
import { getMediaFile } from "@/history/mediaFile"
import { useRefreshes } from "@/history/store"
import type { Upload } from "@/history/types"
import { colors } from "@/theme/colors"

type Props = GridRows["cells"] & { group: string; onOpen: (upload: Upload) => void }

const CellRow = ({ cells, size, group, onOpen }: Props) => {
    const attempt = useRefreshes()
    const cellLayout = { width: size, height: size }
    return (
        <View layout={{ flexDirection: "row", gap: GRID_GAP }}>
            {cells.map((cell, i) =>
                cell.type === "sending" ? (
                    <SendingCell key={getCellKey(cell)} id={cell.id} size={size} />
                ) : (
                    <Thumb
                        key={i}
                        file={getMediaFile(cell.upload)}
                        group={group}
                        hasDuration
                        attempt={attempt}
                        onPress={() => onOpen(cell.upload)}
                        layout={cellLayout}
                        style={{ background: colors.base }}
                    />
                ),
            )}
        </View>
    )
}

export default CellRow
