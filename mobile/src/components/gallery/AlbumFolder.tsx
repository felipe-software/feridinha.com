import { StyledText, Touchable } from "app-controls"
import { Thumb } from "app-media"
import { View } from "nitro-ui-renderer"
import { getMediaFile } from "@/history/mediaFile"
import type { Album } from "@/history/types"
import { messages } from "@/i18n"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"

export const FOLDER_WIDTH = 124
export const FOLDER_HEIGHT = 118

const COVER_WIDTH = FOLDER_WIDTH * 0.44
const COVER_PLACES = [
    { layout: { top: 10, left: 8 }, rotate: -4 },
    { layout: { top: 10, right: 8 }, rotate: 5 },
    { layout: { top: 2, left: FOLDER_WIDTH * 0.28 }, rotate: 0 },
]

type Props = { album: Album; onPress: () => void }

const AlbumFolder = ({ album: { name, uploads }, onPress }: Props) => {
    const title = name || messages.untitledAlbum
    const covers = uploads.slice(0, COVER_PLACES.length)
    const places = COVER_PLACES.slice(-covers.length)
    return (
        <View layout={{ width: FOLDER_WIDTH, height: FOLDER_HEIGHT }}>
            <View
                layout={{ position: "absolute", top: 10, left: 0, width: 56, height: 20 }}
                style={{ background: colors.folder, cornerRadius: 8, maskedCorners: ["topLeft", "topRight"] }}
            />
            <View
                layout={{ position: "absolute", top: 18, right: 0, bottom: 0, left: 0 }}
                style={{ background: colors.folder, cornerRadius: 12 }}
            />
            {covers.toReversed().map((upload, i) => (
                <View
                    key={upload.name}
                    layout={{
                        position: "absolute",
                        width: COVER_WIDTH,
                        height: 66,
                        overflow: "hidden",
                        ...places[i]!.layout,
                    }}
                    style={{ background: colors.base, cornerRadius: 6, rotate: places[i]!.rotate }}
                >
                    <Thumb file={getMediaFile(upload)} layout={FILL} />
                </View>
            ))}
            <View
                layout={{
                    position: "absolute",
                    right: 0,
                    bottom: 0,
                    left: 0,
                    height: 52,
                    justifyContent: "center",
                    paddingHorizontal: 10,
                }}
                style={{ background: colors.surface, cornerRadius: 12 }}
            >
                <StyledText role="hidden" text={title} fontSize={13} maxScale={1.2} lines={1} isPrivate />
                <StyledText
                    role="hidden"
                    text={`${uploads.length}`}
                    color={colors.listMuted}
                    fontSize={12}
                    lineHeight={16}
                    maxScale={1.2}
                />
            </View>
            <Touchable
                role="button"
                isPrivate
                label={`${title}, ${uploads.length}`}
                ripple={colors.ripple}
                onPress={onPress}
                layout={{ position: "absolute", top: 18, right: 0, bottom: 0, left: 0 }}
                style={{ cornerRadius: 12 }}
            />
        </View>
    )
}

export default AlbumFolder
