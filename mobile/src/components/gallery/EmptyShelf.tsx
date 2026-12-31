import { StyledText, Touchable } from "app-controls"
import { Device } from "app-device"
import { View } from "nitro-ui-renderer"
import { FOLDER_HEIGHT } from "@/components/gallery/AlbumFolder"
import { SHELF_BOTTOM, SHELF_SIDE, SHELF_TOP } from "@/components/gallery/AlbumShelf"
import FolderBack from "@/components/gallery/FolderBack"
import { SITE_URL } from "@/config"
import { messages } from "@/i18n"
import { colors } from "@/theme/colors"

const EmptyShelf = () => (
    <View layout={{ paddingTop: SHELF_TOP, paddingHorizontal: SHELF_SIDE, paddingBottom: SHELF_BOTTOM }}>
        <View layout={{ height: FOLDER_HEIGHT }}>
            <FolderBack color={colors.surface} />
            <Touchable
                role="button"
                label={`${messages.noAlbums}, ${messages.createAlbum}`}
                ripple={colors.ripple}
                onPress={() => Device.openUrl(SITE_URL)}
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
                style={{ cornerRadius: 12 }}
            >
                <StyledText role="hidden" text={messages.noAlbums} weight={700} fontSize={18} maxScale={1.2} />
                <StyledText
                    role="hidden"
                    text={messages.createAlbum}
                    color={colors.listMuted}
                    fontSize={14}
                    lineHeight={20}
                    maxScale={1.2}
                />
            </Touchable>
        </View>
    </View>
)

export default EmptyShelf
