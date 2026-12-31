import { List, ListDataSource, type ListProps, type ListRenderers, type ScrollEvent } from "nitro-ui-renderer"
import { useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref } from "react"
import FilterRow from "@/components/filters/FilterRow"
import AlbumShelf from "@/components/gallery/AlbumShelf"
import CellRow from "@/components/gallery/CellRow"
import DayTitle from "@/components/gallery/DayTitle"
import EmptyShelf from "@/components/gallery/EmptyShelf"
import HomeMessage from "@/components/gallery/HomeMessage"
import { getDayLabel } from "@/history/dayLabel"
import { FILTER_ROW, getCellKey, GRID_COMPARISONS, type GridItem, type GridRows } from "@/history/gridRows"
import { refreshHistory } from "@/history/store"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"
import { openPhoto } from "@/photo/openPhoto"
import { colors } from "@/theme/colors"

export type GridHandle = {
    scrollToTop: () => void
    scrollToFilters: () => void
    releaseScroll: () => void
}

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

const REPEATED_ALIGNMENT = 1e-6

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

    const scrollTo = (findItem: (items: GridItem[]) => GridItem | undefined, alignment: number) => {
        setAnchor(undefined)
        requestAnimationFrame(() => {
            const item = findItem(latest.current.items)
            if (item) setAnchor({ type: item.type, key: item.key, alignment })
        })
    }

    useImperativeHandle(
        ref,
        () => ({
            scrollToTop: () => scrollTo(([first]) => first, 0),
            scrollToFilters: () =>
                setAnchor((current) => ({
                    ...FILTER_ROW,
                    alignment: current?.alignment === 0 ? REPEATED_ALIGNMENT : 0,
                })),
            releaseScroll: () => setAnchor(undefined),
        }),
        [],
    )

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
                onSettle: (settled) => scrollTo((rows) => findRow(rows, settled), 0.5),
            })
        return {
            shelf: ({ item }) => {
                if (!item.data.length) return <EmptyShelf />
                return <AlbumShelf albums={item.data} onOpen={(id) => latest.current.onOpenAlbum?.(id)} />
            },
            filters: () => <FilterRow />,
            noMatch: () => <HomeMessage title={messages.emptyFilter} bottomSpace={12} />,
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
