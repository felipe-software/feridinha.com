import { FlashList, type ListRenderItem } from "@shopify/flash-list"
import { useCallback, useImperativeHandle, useState, type ReactElement, type Ref } from "react"
import { RefreshControl, useWindowDimensions, View } from "react-native"
import DayTitle from "@/components/gallery/DayTitle"
import SendingCell from "@/components/gallery/SendingCell"
import UploadCell from "@/components/gallery/UploadCell"
import { COLUMNS, type GridItem } from "@/history/gridItems"
import { refreshHistory } from "@/history/store"
import type { Upload } from "@/history/types"
import { useGridCells } from "@/photo/useGridCells"
import { usePhotoOpener } from "@/photo/usePhotoOpener"
import { colors } from "@/theme"

const GAP = 2
const DRAW_DISTANCE = 600
const KEEP_POSITION = { disabled: true }

const getKey = ({ key }: GridItem) => key
const getType = ({ type }: GridItem) => type
const setSpan = (layout: { span?: number }, { type }: GridItem) => {
    layout.span = type === "day" ? COLUMNS : 1
}

export type GridHandle = { scrollToTop: () => void }

type Props = {
    ref?: Ref<GridHandle>
    items: GridItem[]
    header?: ReactElement
    bottomSpace: number
}

const HistoryGrid = ({ ref, items, header, bottomSpace }: Props) => {
    const { width } = useWindowDimensions()
    const [isRefreshing, setIsRefreshing] = useState(false)
    const cellSize = (width - GAP * (COLUMNS - 1)) / COLUMNS

    const refresh = async () => {
        setIsRefreshing(true)
        await refreshHistory()
        setIsRefreshing(false)
    }

    const { list, area, keepCell, findCell } = useGridCells(items)

    useImperativeHandle(ref, () => ({
        scrollToTop: () => list.current?.scrollToOffset({ offset: 0, animated: false }),
    }))

    const openPhoto = usePhotoOpener()
    const open = useCallback(
        ({ name }: Upload) => {
            const uploads = items.flatMap((item) => (item.type === "upload" ? [item.upload] : []))
            openPhoto({ name, uploads, findCell })
        },
        [findCell, items, openPhoto],
    )

    const renderItem = useCallback<ListRenderItem<GridItem>>(
        ({ item }) => {
            if (item.type === "day") return <DayTitle label={item.label} />
            const style = {
                width: cellSize,
                height: cellSize,
                marginBottom: GAP,
                marginLeft: (item.column * GAP) / COLUMNS,
            }
            return (
                <View ref={(view) => keepCell(item.key, view)} collapsable={false} style={style}>
                    {item.type === "sending" ? (
                        <SendingCell id={item.id} />
                    ) : (
                        <UploadCell upload={item.upload} onOpen={open} />
                    )}
                </View>
            )
        },
        [cellSize, keepCell, open],
    )

    return (
        <View ref={area} collapsable={false} className="flex-1">
            <FlashList
                ref={list}
                data={items}
                renderItem={renderItem}
                keyExtractor={getKey}
                getItemType={getType}
                overrideItemLayout={setSpan}
                numColumns={COLUMNS}
                drawDistance={DRAW_DISTANCE}
                maintainVisibleContentPosition={KEEP_POSITION}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={header}
                contentContainerStyle={{ paddingBottom: bottomSpace }}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={refresh}
                        colors={[colors.purple]}
                        progressBackgroundColor={colors.surface}
                    />
                }
            />
        </View>
    )
}

export default HistoryGrid
