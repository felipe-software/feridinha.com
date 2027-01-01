import { Device } from "app-device"
import { PhotoPager, PhotoStrip } from "app-media"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useState } from "react"
import DetailsSheet from "@/components/photo/DetailsSheet"
import PhotoActions from "@/components/photo/PhotoActions"
import PhotoHeader from "@/components/photo/PhotoHeader"
import SuggestSheet from "@/components/photo/SuggestSheet"
import VideoControls from "@/components/photo/VideoControls"
import ConfirmSheet from "@/components/sheet/ConfirmSheet"
import TextSheet from "@/components/sheet/TextSheet"
import { IS_THE_LITTLE_F } from "@/config"
import { suggestHighlight } from "@/highlights/suggestHighlight"
import { deleteUpload } from "@/history/deleteUpload"
import { describeUpload, MAX_DESCRIPTION } from "@/history/editAlbum"
import { getMediaKind } from "@/history/mediaKind"
import { refreshHistory, useUpload } from "@/history/store"
import { messages } from "@/i18n"
import trashIcon from "@/icons/solar/trash-bin-minimalistic-linear.svg"
import { useBack } from "@/launch/useBack"
import { forgetPhoto, type OpenPhoto } from "@/photo/openPhoto"
import { usePhotoDeck } from "@/photo/usePhotoDeck"
import { FILL } from "@/theme/layout"

const GAP = 12
const STRIP_HEIGHT = 46

const PhotoScreen = ({ photo }: { photo: OpenPhoto }) => {
    const { top, bottom } = useSafeAreaInsets()
    const { deck, upload: shown, remove } = usePhotoDeck(photo)
    const ownUpload = useUpload(shown.name)
    const upload = ownUpload ?? shown
    const kind = getMediaKind(upload.mimeType)
    const canSuggest = kind !== "file" && !IS_THE_LITTLE_F
    const [sheet, setSheet] = useState<"suggest" | "details" | "description" | "delete">()
    const [isDeleting, setIsDeleting] = useState(false)

    const close = () => deck.close()
    const closeSheet = () => setSheet(undefined)

    useBack(close)

    const deleteShown = async () => {
        setIsDeleting(true)
        try {
            await deleteUpload(upload)
            remove(upload.name)
        } catch {
            Device.showToast(messages.deleteError)
        } finally {
            setIsDeleting(false)
        }
    }

    const suggest = async (isNameHidden: boolean) => {
        try {
            await suggestHighlight(upload.name, isNameHidden)
            refreshHistory()
            Device.showToast(messages.suggested)
        } catch {
            Device.showToast(messages.actionError)
        }
    }

    return (
        <>
            <PhotoPager deck={deck} topInset={top} bottomInset={bottom} onClosed={forgetPhoto} layout={FILL}>
                <PhotoHeader
                    top={top}
                    isOwn={!!ownUpload}
                    isDeleting={isDeleting}
                    onBack={close}
                    onSuggest={canSuggest ? () => setSheet("suggest") : undefined}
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
                    {kind === "video" && <VideoControls key={`video-${upload.name}`} deck={deck} />}
                    <PhotoStrip deck={deck} layout={{ height: STRIP_HEIGHT }} />
                    <PhotoActions key={`actions-${upload.name}`} upload={upload} />
                </View>
            </PhotoPager>
            {sheet === "suggest" && <SuggestSheet onSend={suggest} onClosed={closeSheet} />}
            {sheet === "details" && (
                <DetailsSheet upload={upload} onDescribe={() => setSheet("description")} onClosed={closeSheet} />
            )}
            {sheet === "description" && (
                <TextSheet
                    multiline
                    title={messages.description}
                    placeholder={messages.descriptionHint}
                    defaultValue={upload.description ?? ""}
                    maxLength={MAX_DESCRIPTION}
                    onSave={(description) => describeUpload(upload, description)}
                    onClosed={closeSheet}
                />
            )}
            {sheet === "delete" && (
                <ConfirmSheet
                    title={messages.deleteTitles[kind]}
                    icon={trashIcon}
                    label={messages.delete}
                    onConfirm={deleteShown}
                    onClosed={closeSheet}
                />
            )}
        </>
    )
}

export default PhotoScreen
