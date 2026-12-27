import { useSafeAreaInsets } from "nitro-ui-renderer"
import { useCallback, useMemo, useRef, useState } from "react"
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
import { getCellSize, getHomeItems } from "@/history/gridRows"
import { refreshHistory, useHistory } from "@/history/store"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import refreshIcon from "@/icons/refresh.svg"
import { MAX_FILES, pickFiles } from "@/sending/pickFiles"
import { addSendings, useSendingIds } from "@/sending/queue"

const ALBUM_FADE = 150

const GalleryHome = () => {
    const { bottom } = useSafeAreaInsets()
    const { width } = useWindowSize()
    const { history, hasError } = useHistory()
    const sendingIds = useSendingIds()
    const grid = useRef<GridHandle>(null)
    const [isChoosing, setIsChoosing] = useState(false)
    const [albumId, setAlbumId] = useState<string>()

    const albums = useMemo(() => (history ? getAlbums(history) : []), [history])
    const items = useMemo(
        () => getHomeItems(history?.uploads ?? [], sendingIds, albums, getCellSize(width)),
        [albums, history?.uploads, sendingIds, width],
    )
    const album = albums.find(({ id }) => id === albumId)
    const bottomSpace = getDockSpace(bottom)

    const closeAlbum = useCallback(() => setAlbumId(undefined), [])
    const pick = async () => {
        const files = await pickFiles(MAX_FILES)
        if (!files.length) return
        addSendings(files)
        grid.current?.scrollToTop()
    }

    const renderContent = () => {
        if (items.length) {
            return (
                <HistoryGrid ref={grid} group="home" items={items} bottomSpace={bottomSpace} onOpenAlbum={setAlbumId} />
            )
        }
        if (history) return <HomeMessage title={messages.emptyHistory} bottomSpace={bottomSpace} />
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
            </HomeTabs>
            <CrossFade name={album?.id ?? "home"} duration={ALBUM_FADE}>
                {album && <AlbumScreen album={album} onClose={closeAlbum} />}
            </CrossFade>
            {isChoosing && <SendSheet onPickFiles={pick} onClosed={() => setIsChoosing(false)} />}
        </>
    )
}

export default GalleryHome
