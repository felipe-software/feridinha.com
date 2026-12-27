import { List, ListDataSource, type ListProps, type ListRenderers, type ScrollEvent } from "nitro-ui-renderer"
import { useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref } from "react"
import AlbumShelf from "@/components/gallery/AlbumShelf"
import CellRow from "@/components/gallery/CellRow"
import DayTitle from "@/components/gallery/DayTitle"
import { getDayLabel } from "@/history/dayLabel"
import { getCellKey, GRID_COMPARISONS, type GridItem, type GridRows } from "@/history/gridRows"
import { refreshHistory } from "@/history/store"
import type { Upload } from "@/history/types"
import { openPhoto } from "@/photo/openPhoto"
import { colors } from "@/theme/colors"

export type GridHandle = { scrollToTop: () => void }

type Props = {
    ref?: Ref<GridHandle>
    group: string
    items: GridItem[]
    topSpace?: number
    bottomSpace: number
    onScroll?: (event: ScrollEvent) => void
    onOpenAlbum?: (id: string) => void
}

type Anchor = ListProps<GridRows>["anchorItem"]

const createSource = (items: GridItem[]) => {
    const source = new ListDataSource<GridRows>({ isContentEqualByType: GRID_COMPARISONS })
    source.replaceData(items)
    return source
}

const getUploads = (items: GridItem[]) =>
    items
        .flatMap((item) => (item.type === "cells" ? item.data.cells : []))
        .flatMap((cell) => (cell.type === "upload" ? [cell.upload] : []))

const findRow = (items: GridItem[], name: string) =>
    items.find((item) => item.type === "cells" && item.data.cells.some((cell) => getCellKey(cell) === name))

const HistoryGrid = ({ ref, group, items, topSpace = 0, bottomSpace, onScroll, onOpenAlbum }: Props) => {
    const [source] = useState(() => createSource(items))
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [anchor, setAnchor] = useState<Anchor>()
    const latest = useRef({ items, onOpenAlbum })

    useLayoutEffect(() => {
        latest.current = { items, onOpenAlbum }
    })

    useLayoutEffect(() => source.replaceData(items), [items, source])

    const scrollTo = (item: GridItem | undefined, alignment: number) => {
        setAnchor(undefined)
        if (item) requestAnimationFrame(() => setAnchor({ type: item.type, key: item.key, alignment }))
    }

    useImperativeHandle(ref, () => ({ scrollToTop: () => scrollTo(latest.current.items[0], 0) }), [])

    const refresh = async () => {
        setIsRefreshing(true)
        await refreshHistory()
        setIsRefreshing(false)
    }

    const renderers = useMemo<ListRenderers<GridRows>>(() => {
        const open = ({ name }: Upload) =>
            openPhoto({
                name,
                uploads: getUploads(latest.current.items),
                group,
                onSettle: (settled) => scrollTo(findRow(latest.current.items, settled), 0.5),
            })
        return {
            shelf: ({ item }) => <AlbumShelf albums={item.data} onOpen={(id) => latest.current.onOpenAlbum?.(id)} />,
            day: ({ item }) => <DayTitle label={getDayLabel(item.data.day, item.data.today)} />,
            cells: ({ item }) => <CellRow {...item.data} group={group} onOpen={open} />,
        }
    }, [group])

    return (
        <List
            dataSource={source}
            renderers={renderers}
            anchorItem={anchor}
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            contentPadding={{ top: topSpace, bottom: bottomSpace }}
            refreshControl={{
                onRefresh: refresh,
                refreshing: isRefreshing,
                progressViewOffset: topSpace,
                tintColor: colors.purple,
            }}
            layout={{ flex: 1 }}
        />
    )
}

export default HistoryGrid
