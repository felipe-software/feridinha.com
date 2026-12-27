import { StyledText } from "app-controls"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useMemo } from "react"
import { useScreen } from "@/analytics/useScreen"
import HistoryGrid from "@/components/gallery/HistoryGrid"
import GlyphButton from "@/components/ui/GlyphButton"
import { getAlbumItems, getCellSize } from "@/history/gridRows"
import type { Album } from "@/history/types"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import backIcon from "@/icons/back.svg"
import { useBack } from "@/launch/useBack"
import { colors } from "@/theme/colors"

type Props = { album: Album; onClose: () => void }

const AlbumScreen = ({ album: { id, name, uploads }, onClose }: Props) => {
    const { top, bottom } = useSafeAreaInsets()
    const { width } = useWindowSize()
    const items = useMemo(() => getAlbumItems(uploads, getCellSize(width)), [uploads, width])

    useScreen("Album")
    useBack(onClose)

    return (
        <View layout={{ flex: 1, paddingTop: top }} style={{ background: colors.baseDark }}>
            <View
                layout={{
                    height: 52,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    paddingRight: 16,
                    paddingLeft: 4,
                }}
            >
                <GlyphButton icon={backIcon} label={messages.back} onPress={onClose} />
                <StyledText
                    role="header"
                    text={name || messages.untitledAlbum}
                    weight={700}
                    fontSize={18}
                    lineHeight={28}
                    maxScale={1.3}
                    lines={1}
                    isPrivate
                    layout={{ flex: 1 }}
                />
                <StyledText
                    text={`${uploads.length}`}
                    color={colors.listMuted}
                    fontSize={14}
                    lineHeight={20}
                    maxScale={1.3}
                />
            </View>
            <HistoryGrid group={id} items={items} bottomSpace={bottom} />
        </View>
    )
}

export default AlbumScreen
