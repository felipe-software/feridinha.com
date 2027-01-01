import { Thumb } from "app-media"
import { View } from "nitro-ui-renderer"
import SendingCell from "@/components/gallery/SendingCell"
import { getCellKey, GRID_GAP, type GridRows } from "@/history/gridRows"
import { getMediaFile } from "@/history/mediaFile"
import { isSelecting, toggleSelected, useSelection } from "@/history/selection"
import { useRefreshes } from "@/history/store"
import type { Upload } from "@/history/types"
import { colors } from "@/theme/colors"

type Props = GridRows["cells"] & { group: string; onOpen: (upload: Upload) => void }

const CellRow = ({ cells, size, group, onOpen }: Props) => {
    const attempt = useRefreshes()
    const selection = useSelection()
    const press = (upload: Upload) => (isSelecting() ? toggleSelected(upload.name) : onOpen(upload))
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
                        isSelected={selection.has(cell.upload.name)}
                        onPress={() => press(cell.upload)}
                        onLongPress={() => toggleSelected(cell.upload.name)}
                        layout={cellLayout}
                        style={{ background: colors.base }}
                    />
                ),
            )}
        </View>
    )
}

export default CellRow
