import { Device } from "app-device"
import { View } from "nitro-ui-renderer"
import ContentSheet from "@/components/sheet/ContentSheet"
import ActionButton from "@/components/ui/ActionButton"
import { messages } from "@/i18n"
import pasteIcon from "@/icons/solar/clipboard-paste-linear.svg"
import fileIcon from "@/icons/solar/file-linear.svg"
import photosIcon from "@/icons/solar/gallery-linear.svg"
import type { FileSource } from "@/sending/pickFiles"

type Props = { onPick: (source: FileSource) => void; onClosed: () => void }

const SendSheet = ({ onPick, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {(close) => {
            const run = (action: () => void) => {
                close()
                action()
            }
            return (
                <View layout={{ gap: 8 }}>
                    <ActionButton
                        isPrimary
                        icon={photosIcon}
                        label={messages.photosAndVideos}
                        onPress={() => run(() => onPick("media"))}
                    />
                    <ActionButton icon={fileIcon} label={messages.files} onPress={() => run(() => onPick("files"))} />
                    <ActionButton
                        icon={pasteIcon}
                        label={messages.pasteLink}
                        onPress={() => run(Device.openClipboardSheet)}
                    />
                </View>
            )
        }}
    </ContentSheet>
)

export default SendSheet
