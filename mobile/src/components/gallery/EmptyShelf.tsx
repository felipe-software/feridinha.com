import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import { FOLDER_HEIGHT } from "@/components/gallery/AlbumFolder"
import { SHELF_BOTTOM, SHELF_SIDE, SHELF_TOP } from "@/components/gallery/AlbumShelf"
import FolderBack from "@/components/gallery/FolderBack"
import { messages } from "@/i18n"
import { colors } from "@/theme/colors"

const EmptyShelf = () => (
    <View layout={{ paddingTop: SHELF_TOP, paddingHorizontal: SHELF_SIDE, paddingBottom: SHELF_BOTTOM }}>
        <View layout={{ height: FOLDER_HEIGHT }}>
            <FolderBack color={colors.surface} />
            <View
                layout={{
                    position: "absolute",
                    top: 18,
                    right: 0,
                    bottom: 0,
                    left: 0,
                    justifyContent: "center",
                    gap: 4,
                    paddingHorizontal: 16,
                }}
            >
                <StyledText text={messages.noAlbums} weight={700} fontSize={18} maxScale={1.2} />
                <StyledText
                    text={messages.createAlbum}
                    color={colors.listMuted}
                    fontSize={14}
                    lineHeight={20}
                    maxScale={1.2}
                />
            </View>
        </View>
    </View>
)

export default EmptyShelf
