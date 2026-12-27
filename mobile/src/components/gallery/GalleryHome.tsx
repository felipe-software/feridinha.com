import RefreshIcon from "@expo/material-symbols/refresh.xml"
import { Host } from "@expo/ui/jetpack-compose"
import { useCallback, useMemo, useRef, useState } from "react"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import ActionButton from "@/components/ActionButton"
import AccountSheet from "@/components/gallery/AccountSheet"
import AlbumScreen from "@/components/gallery/AlbumScreen"
import AlbumShelf from "@/components/gallery/AlbumShelf"
import BottomBar, { getBarSpace } from "@/components/gallery/BottomBar"
import GhostGrid from "@/components/gallery/GhostGrid"
import HistoryGrid, { type GridHandle } from "@/components/gallery/HistoryGrid"
import HomeHeader from "@/components/gallery/HomeHeader"
import HomeMessage from "@/components/gallery/HomeMessage"
import SendSheet from "@/components/gallery/SendSheet"
import { getAlbums, getDayItems } from "@/history/gridItems"
import { refreshHistory } from "@/history/store"
import type { History } from "@/history/types"
import { messages } from "@/i18n"
import { pickFiles } from "@/sending/pickFiles"
import { addSendings, useSendingIds } from "@/sending/queue"
import { materialTheme } from "@/theme"

type Props = { history?: History; hasError: boolean }

const GalleryHome = ({ history, hasError }: Props) => {
    const { bottom } = useSafeAreaInsets()
    const sendingIds = useSendingIds()
    const grid = useRef<GridHandle>(null)
    const [sheet, setSheet] = useState<"send" | "account">()
    const [albumId, setAlbumId] = useState<string>()

    const albums = useMemo(() => (history ? getAlbums(history) : []), [history])
    const items = useMemo(() => getDayItems(history?.uploads ?? [], sendingIds), [history?.uploads, sendingIds])
    const album = albums.find(({ id }) => id === albumId)
    const bottomSpace = getBarSpace(bottom)

    const closeSheet = () => setSheet(undefined)
    const closeAlbum = useCallback(() => setAlbumId(undefined), [])
    const pick = async () => {
        const files = await pickFiles(true)
        if (!files.length) return
        addSendings(files)
        grid.current?.scrollToTop()
    }

    const renderContent = () => {
        if (items.length) {
            const shelf = albums.length ? <AlbumShelf albums={albums} onOpen={setAlbumId} /> : undefined
            return (
                <HistoryGrid ref={grid} items={items} header={shelf} bottomSpace={bottomSpace} />
            )
        }
        if (history) return <HomeMessage title={messages.emptyHistory} bottomSpace={bottomSpace} />
        if (!hasError) return <GhostGrid />
        return (
            <HomeMessage title={messages.historyError} bottomSpace={bottomSpace}>
                <Host matchContents={{ vertical: true }} {...materialTheme}>
                    <ActionButton icon={RefreshIcon} label={messages.retry} onClick={refreshHistory} />
                </Host>
            </HomeMessage>
        )
    }

    return (
        <>
            <HomeHeader />
            <View className="flex-1">{renderContent()}</View>
            <BottomBar
                accountImage={history?.user.profileImage}
                onSend={() => setSheet("send")}
                onAccount={() => setSheet("account")}
            />
            {album && <AlbumScreen album={album} onClose={closeAlbum} />}
            {sheet === "send" && <SendSheet onPickFiles={pick} onClosed={closeSheet} />}
            {sheet === "account" && <AccountSheet user={history?.user} onClosed={closeSheet} />}
        </>
    )
}

export default GalleryHome
