import { View } from "nitro-ui-renderer"
import ContentSheet from "@/components/sheet/ContentSheet"
import SheetTitle from "@/components/sheet/SheetTitle"
import ActionButton from "@/components/ui/ActionButton"
import { getMediaKind } from "@/history/mediaKind"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"
import closeIcon from "@/icons/solar/close-linear.svg"
import trashIcon from "@/icons/solar/trash-bin-minimalistic-linear.svg"

type Props = { upload: Upload; onDelete: () => void; onClosed: () => void }

const DeleteSheet = ({ upload, onDelete, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {(close) => {
            const confirm = () => {
                close()
                onDelete()
            }
            return (
                <>
                    <SheetTitle text={messages.deleteTitles[getMediaKind(upload.mimeType)]} />
                    <View layout={{ gap: 8 }}>
                        <ActionButton isPrimary icon={trashIcon} label={messages.delete} onPress={confirm} />
                        <ActionButton icon={closeIcon} label={messages.cancel} onPress={close} />
                    </View>
                </>
            )
        }}
    </ContentSheet>
)

export default DeleteSheet
