import { StyledText } from "app-controls"
import { Device } from "app-device"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useMemo, useState } from "react"
import HistoryGrid from "@/components/gallery/HistoryGrid"
import TextSheet from "@/components/sheet/TextSheet"
import { getDockSpace } from "@/components/tabs/TabDock"
import GlyphButton from "@/components/ui/GlyphButton"
import ScreenHeader from "@/components/ui/ScreenHeader"
import { SITE_URL } from "@/config"
import { MAX_ALBUM_NAME, renameAlbum } from "@/history/editAlbum"
import { getCellSize, getPlainItems } from "@/history/gridRows"
import { useIsSelecting } from "@/history/selection"
import type { Album } from "@/history/types"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import penIcon from "@/icons/solar/pen-linear.svg"
import shareIcon from "@/icons/solar/share-linear.svg"
import { useBack } from "@/launch/useBack"
import { colors } from "@/theme/colors"

type Props = { album: Album; isNew: boolean; onClose: () => void }

const AlbumScreen = ({ album: { id, name, uploads }, isNew, onClose }: Props) => {
    const { top, bottom } = useSafeAreaInsets()
    const { width } = useWindowSize()
    const isSelecting = useIsSelecting()
    const [isRenaming, setIsRenaming] = useState(isNew)
    const items = useMemo(() => getPlainItems(uploads, getCellSize(width)), [uploads, width])

    useBack(onClose)

    return (
        <>
            <View layout={{ flex: 1, paddingTop: top }} style={{ background: colors.baseDark }}>
                <ScreenHeader title={name || messages.untitledAlbum} onBack={onClose}>
                    <StyledText
                        text={`${uploads.length}`}
                        color={colors.listMuted}
                        fontSize={14}
                        lineHeight={20}
                        maxScale={1.3}
                    />
                    <GlyphButton
                        icon={shareIcon}
                        label={messages.share}
                        onPress={() => Device.shareText(`${SITE_URL}/album/${id}`)}
                    />
                    <GlyphButton icon={penIcon} label={messages.editAlbum} onPress={() => setIsRenaming(true)} />
                </ScreenHeader>
                <HistoryGrid group={id} items={items} bottomSpace={isSelecting ? getDockSpace(bottom) : bottom} />
            </View>
            {isRenaming && (
                <TextSheet
                    title={messages.editAlbum}
                    placeholder={messages.albumTitle}
                    defaultValue={name}
                    maxLength={MAX_ALBUM_NAME}
                    onSave={(title) => renameAlbum(id, title)}
                    onClosed={() => setIsRenaming(false)}
                />
            )}
        </>
    )
}

export default AlbumScreen
