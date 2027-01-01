import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import DetailsRow from "@/components/photo/DetailsRow"
import ContentSheet from "@/components/sheet/ContentSheet"
import SheetTitle from "@/components/sheet/SheetTitle"
import ActionButton from "@/components/ui/ActionButton"
import { getDay, getDayLabel } from "@/history/dayLabel"
import { useHistory } from "@/history/store"
import type { Upload } from "@/history/types"
import { languageTag, messages } from "@/i18n"
import penIcon from "@/icons/solar/pen-linear.svg"
import { formatSize } from "@/photo/formatSize"

const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString(languageTag, { hour: "2-digit", minute: "2-digit" })

type Props = { upload: Upload; onDescribe: () => void; onClosed: () => void }

const DetailsSheet = ({ upload, onDescribe, onClosed }: Props) => {
    const { name, size, createdAt, albumId, description } = upload
    const { history } = useHistory()
    const album = history?.albums.find(({ id }) => id === albumId)
    const albumName = album ? album.name || messages.untitledAlbum : messages.noAlbum

    return (
        <ContentSheet onClosed={onClosed}>
            {() => (
                <>
                    <SheetTitle text={messages.details} />
                    <View layout={{ gap: 20 }}>
                        <DetailsRow
                            label={messages.date}
                            value={`${getDayLabel(getDay(createdAt))}, ${formatTime(createdAt)}`}
                        />
                        <DetailsRow label={messages.album} value={albumName} />
                        <DetailsRow label={messages.size} value={formatSize(size)} />
                        <DetailsRow label={messages.name} value={name} />
                    </View>
                    {description && <StyledText text={description} fontSize={16} lineHeight={24} maxScale={1.3} />}
                    {album && (
                        <ActionButton
                            icon={penIcon}
                            label={description ? messages.editDescription : messages.addDescription}
                            onPress={onDescribe}
                        />
                    )}
                </>
            )}
        </ContentSheet>
    )
}

export default DetailsSheet
