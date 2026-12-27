import { useSafeAreaInsets, type ScrollEvent } from "nitro-ui-renderer"
import { useCallback, useMemo, useRef, useState } from "react"
import FilterBar, { getFilterSpace } from "@/components/filters/FilterBar"
import AlbumScreen from "@/components/gallery/AlbumScreen"
import GhostGrid from "@/components/gallery/GhostGrid"
import HistoryGrid, { type GridHandle } from "@/components/gallery/HistoryGrid"
import HomeMessage from "@/components/gallery/HomeMessage"
import SendSheet from "@/components/gallery/SendSheet"
import HomeTabs from "@/components/tabs/HomeTabs"
import { getDockSpace } from "@/components/tabs/TabDock"
import ActionButton from "@/components/ui/ActionButton"
import CrossFade from "@/components/ui/CrossFade"
import { getAlbums } from "@/history/albums"
import { filterUploads, type Filter } from "@/history/filters"
import { getCellSize, getHomeItems, getPlainItems } from "@/history/gridRows"
import { refreshHistory, useHistory } from "@/history/store"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import refreshIcon from "@/icons/solar/restart-linear.svg"
import { MAX_FILES, pickFiles } from "@/sending/pickFiles"
import { addSendings, useSendingIds } from "@/sending/queue"

const ALBUM_FADE = 150
const SCROLL_START = 8

const GalleryHome = () => {
    const { top, bottom } = useSafeAreaInsets()
    const { width } = useWindowSize()
    const { history, hasError } = useHistory()
    const sendingIds = useSendingIds()
    const grid = useRef<GridHandle>(null)
    const [isChoosing, setIsChoosing] = useState(false)
    const [albumId, setAlbumId] = useState<string>()
    const [filter, setFilter] = useState<Filter>("all")
    const [isScrolled, setIsScrolled] = useState(false)

    const albums = useMemo(() => (history ? getAlbums(history) : []), [history])
    const items = useMemo(() => {
        const uploads = history?.uploads ?? []
        const size = getCellSize(width)
        if (filter === "all") return getHomeItems(uploads, sendingIds, albums, size)
        return getPlainItems(filterUploads(uploads, filter), size)
    }, [albums, filter, history?.uploads, sendingIds, width])
    const album = albums.find(({ id }) => id === albumId)
    const bottomSpace = getDockSpace(bottom)
    const hasFilters = filter !== "all" || items.length > 0

    const closeAlbum = useCallback(() => setAlbumId(undefined), [])
    const readScroll = useCallback(
        ({ contentOffset }: ScrollEvent) => setIsScrolled(contentOffset.y > SCROLL_START),
        [],
    )
    const changeFilter = (next: Filter) => {
        setFilter(next)
        setIsScrolled(false)
    }
    const pick = async () => {
        const files = await pickFiles(MAX_FILES)
        if (!files.length) return
        if (filter !== "all") changeFilter("all")
        addSendings(files)
        grid.current?.scrollToTop()
    }

    const renderContent = () => {
        if (items.length) {
            return (
                <HistoryGrid
                    key={filter}
                    ref={grid}
                    group="home"
                    items={items}
                    topSpace={getFilterSpace(top)}
                    bottomSpace={bottomSpace}
                    onScroll={readScroll}
                    onOpenAlbum={setAlbumId}
                />
            )
        }
        if (history) {
            const title = filter === "all" ? messages.emptyHistory : messages.emptyFilter
            return <HomeMessage title={title} bottomSpace={bottomSpace} />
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
                {renderContent()}
                {hasFilters && <FilterBar filter={filter} isScrolled={isScrolled} onChange={changeFilter} />}
            </HomeTabs>
            <CrossFade name={album?.id ?? "home"} duration={ALBUM_FADE}>
                {album && <AlbumScreen album={album} onClose={closeAlbum} />}
            </CrossFade>
            {isChoosing && <SendSheet onPickFiles={pick} onClosed={() => setIsChoosing(false)} />}
        </>
    )
}

export default GalleryHome
