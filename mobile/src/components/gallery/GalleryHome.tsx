import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useCallback, useMemo, useRef, useState } from "react"
import AccountSheet from "@/components/gallery/AccountSheet"
import AlbumScreen from "@/components/gallery/AlbumScreen"
import BottomBar, { getBarSpace } from "@/components/gallery/BottomBar"
import GhostGrid from "@/components/gallery/GhostGrid"
import HistoryGrid, { type GridHandle } from "@/components/gallery/HistoryGrid"
import HomeMessage from "@/components/gallery/HomeMessage"
import SendSheet from "@/components/gallery/SendSheet"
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
import { FILL } from "@/theme/layout"

const ALBUM_FADE = 150

const GalleryHome = ({ top }: { top: number }) => {
    const { bottom } = useSafeAreaInsets()
    const { width } = useWindowSize()
    const { history, hasError } = useHistory()
    const sendingIds = useSendingIds()
    const grid = useRef<GridHandle>(null)
    const [sheet, setSheet] = useState<"send" | "account">()
    const [albumId, setAlbumId] = useState<string>()

    const albums = useMemo(() => (history ? getAlbums(history) : []), [history])
    const items = useMemo(
        () => getHomeItems(history?.uploads ?? [], sendingIds, albums, getCellSize(width)),
        [albums, history?.uploads, sendingIds, width],
    )
    const album = albums.find(({ id }) => id === albumId)
    const bottomSpace = getBarSpace(bottom)

    const closeSheet = () => setSheet(undefined)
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
            <View layout={{ ...FILL, top }}>{renderContent()}</View>
            <BottomBar
                accountImage={history?.user.profileImage}
                onSend={() => setSheet("send")}
                onAccount={() => setSheet("account")}
            />
            <CrossFade name={album?.id ?? "home"} duration={ALBUM_FADE}>
                {album && <AlbumScreen album={album} onClose={closeAlbum} />}
            </CrossFade>
            {sheet === "send" && <SendSheet onPickFiles={pick} onClosed={closeSheet} />}
            {sheet === "account" && <AccountSheet user={history?.user} onClosed={closeSheet} />}
        </>
    )
}

export default GalleryHome
