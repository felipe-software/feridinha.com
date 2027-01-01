import { useSafeAreaInsets, type ScrollEvent, type ViewRef } from "nitro-ui-renderer"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { FilterContext } from "@/components/filters/FilterContext"
import { FILTER_ROW_HEIGHT } from "@/components/filters/FilterRow"
import PinnedFilters, { type PinnedFiltersHandle } from "@/components/filters/PinnedFilters"
import AlbumScreen from "@/components/gallery/AlbumScreen"
import { SHELF_HEIGHT } from "@/components/gallery/AlbumShelf"
import GhostGrid from "@/components/gallery/GhostGrid"
import HistoryGrid, { type GridHandle } from "@/components/gallery/HistoryGrid"
import HomeMessage from "@/components/gallery/HomeMessage"
import SelectionBar from "@/components/gallery/SelectionBar"
import SendSheet from "@/components/gallery/SendSheet"
import HomeTabs from "@/components/tabs/HomeTabs"
import { getDockSpace } from "@/components/tabs/TabDock"
import ActionButton from "@/components/ui/ActionButton"
import CrossFade from "@/components/ui/CrossFade"
import { getAlbums } from "@/history/albums"
import type { Filter } from "@/history/filters"
import { getCellSize, getHomeItems } from "@/history/gridRows"
import { clearSelection, useIsSelecting } from "@/history/selection"
import { refreshHistory, useHistory } from "@/history/store"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import refreshIcon from "@/icons/solar/restart-linear.svg"
import { MAX_FILES, pickFiles, type FileSource } from "@/sending/pickFiles"
import { addSendings, useSendingIds } from "@/sending/queue"

const ALBUM_FADE = 150

const GalleryHome = () => {
    const { top, bottom } = useSafeAreaInsets()
    const { width, height } = useWindowSize()
    const { history, hasError } = useHistory()
    const sendingIds = useSendingIds()
    const isSelecting = useIsSelecting()
    const grid = useRef<GridHandle>(null)
    const filterRow = useRef<ViewRef>(null)
    const pinnedFilters = useRef<PinnedFiltersHandle>(null)
    const scrollOffset = useRef(0)
    const [isChoosing, setIsChoosing] = useState(false)
    const [shownAlbum, setShownAlbum] = useState<{ id: string; isNew: boolean }>()
    const [filter, setFilter] = useState<Filter>("all")

    const albums = useMemo(() => history && getAlbums(history), [history])
    const uploads = history?.uploads
    const bottomSpace = getDockSpace(bottom)
    const shelfHeight = albums ? SHELF_HEIGHT : 0
    const noMatchHeight = Math.max(0, height - top - shelfHeight - FILTER_ROW_HEIGHT - bottomSpace)
    const items = useMemo(
        () =>
            getHomeItems({
                uploads: uploads ?? [],
                sendingIds,
                albums,
                filter,
                size: getCellSize(width),
                filterHeight: FILTER_ROW_HEIGHT,
                noMatchHeight,
            }),
        [albums, filter, noMatchHeight, sendingIds, uploads, width],
    )
    const album = albums?.find(({ id }) => id === shownAlbum?.id)
    const hasFiles = Boolean(uploads?.length || sendingIds.length || albums?.length)
    const hasGrid = hasFiles || filter !== "all"

    useEffect(() => clearSelection, [])

    const openAlbum = (id: string, isNew = false) => {
        clearSelection()
        setShownAlbum({ id, isNew })
    }
    const closeAlbum = () => {
        clearSelection()
        setShownAlbum(undefined)
    }
    const readScroll = useCallback(({ contentOffset }: ScrollEvent) => {
        scrollOffset.current = contentOffset.y
        pinnedFilters.current?.followScroll(contentOffset.y)
    }, [])
    const changeFilter = (next: Filter) => {
        const isPastFilters = scrollOffset.current > shelfHeight
        if (isPastFilters) grid.current?.scrollToFilters()
        else grid.current?.releaseScroll()
        clearSelection()
        setFilter(next)
    }
    const pick = async (source: FileSource) => {
        const files = await pickFiles(source, MAX_FILES)
        if (!files.length) return
        if (filter !== "all") changeFilter("all")
        addSendings(files)
        grid.current?.scrollToTop()
    }

    const renderContent = () => {
        if (hasGrid) {
            return (
                <HistoryGrid
                    ref={grid}
                    group="home"
                    items={items}
                    topSpace={top}
                    bottomSpace={bottomSpace}
                    onScroll={readScroll}
                    onOpenAlbum={openAlbum}
                />
            )
        }
        if (history) {
            return <HomeMessage title={messages.emptyHistory} bottomSpace={bottomSpace} />
        }
        if (!hasError) return <GhostGrid />
        return (
            <HomeMessage title={messages.historyError} bottomSpace={bottomSpace}>
                <ActionButton icon={refreshIcon} label={messages.retry} onPress={refreshHistory} />
            </HomeMessage>
        )
    }

    return (
        <>
            <HomeTabs sendLabel={messages.send} onSend={() => setIsChoosing(true)}>
                <FilterContext value={{ filter, row: filterRow, onChange: changeFilter }}>
                    {renderContent()}
                </FilterContext>
                {hasGrid && (
                    <PinnedFilters
                        ref={pinnedFilters}
                        row={filterRow}
                        rowTop={shelfHeight}
                        filter={filter}
                        onChange={changeFilter}
                    />
                )}
            </HomeTabs>
            <CrossFade name={album?.id ?? "home"} duration={ALBUM_FADE}>
                {album && <AlbumScreen album={album} isNew={!!shownAlbum?.isNew} onClose={closeAlbum} />}
            </CrossFade>
            {isSelecting && <SelectionBar uploads={uploads ?? []} onCreateAlbum={(id) => openAlbum(id, true)} />}
            {isChoosing && <SendSheet onPick={pick} onClosed={() => setIsChoosing(false)} />}
        </>
    )
}

export default GalleryHome
