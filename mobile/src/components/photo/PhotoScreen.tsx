import { Device } from "app-device"
import { PhotoPager, PhotoStrip } from "app-media"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useState } from "react"
import { useScreen } from "@/analytics/useScreen"
import DeleteSheet from "@/components/photo/DeleteSheet"
import DetailsSheet from "@/components/photo/DetailsSheet"
import PhotoActions from "@/components/photo/PhotoActions"
import PhotoHeader from "@/components/photo/PhotoHeader"
import VideoControls from "@/components/photo/VideoControls"
import { deleteUpload } from "@/history/deleteUpload"
import { getMediaKind } from "@/history/mediaKind"
import { messages } from "@/i18n"
import { useBack } from "@/launch/useBack"
import { forgetPhoto, type OpenPhoto } from "@/photo/openPhoto"
import { usePhotoDeck } from "@/photo/usePhotoDeck"
import { FILL } from "@/theme/layout"

const GAP = 12
const STRIP_HEIGHT = 46

const PhotoScreen = ({ photo }: { photo: OpenPhoto }) => {
    const { top, bottom } = useSafeAreaInsets()
    const { deck, upload, remove } = usePhotoDeck(photo)
    const [sheet, setSheet] = useState<"details" | "delete">()
    const [isDeleting, setIsDeleting] = useState(false)

    const close = () => deck.close()
    const closeSheet = () => setSheet(undefined)

    useScreen("Photo")
    useBack(close)

    const deleteShown = async () => {
        setIsDeleting(true)
        try {
            await deleteUpload(upload)
            remove(upload.name)
        } catch (error) {
            reportError(error)
            Device.showToast(messages.deleteError)
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <>
            <PhotoPager deck={deck} topInset={top} bottomInset={bottom} onClosed={forgetPhoto} layout={FILL}>
                <PhotoHeader
                    top={top}
                    isDeleting={isDeleting}
                    onBack={close}
                    onDetails={() => setSheet("details")}
                    onDelete={() => setSheet("delete")}
                />
                <View
                    layout={{
                        position: "absolute",
                        right: 0,
                        bottom: 0,
                        left: 0,
                        gap: GAP,
                        paddingBottom: bottom + GAP,
                    }}
                >
                    {getMediaKind(upload.mimeType) === "video" && (
                        <VideoControls key={`video-${upload.name}`} deck={deck} />
                    )}
                    <PhotoStrip deck={deck} layout={{ height: STRIP_HEIGHT }} />
                    <PhotoActions key={`actions-${upload.name}`} upload={upload} />
                </View>
            </PhotoPager>
            {sheet === "details" && <DetailsSheet upload={upload} onClosed={closeSheet} />}
            {sheet === "delete" && <DeleteSheet upload={upload} onDelete={deleteShown} onClosed={closeSheet} />}
        </>
    )
}

export default PhotoScreen
