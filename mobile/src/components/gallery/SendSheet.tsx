import PasteIcon from "@expo/material-symbols/content_paste.xml"
import PhotosIcon from "@expo/material-symbols/photo_library.xml"
import { Column, Host } from "@expo/ui/jetpack-compose"
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers"
import ActionButton from "@/components/ActionButton"
import ContentSheet from "@/components/ContentSheet"
import { messages } from "@/i18n"
import shareSheet from "@/native/shareSheet"
import { materialTheme } from "@/theme"

type Props = { onPickFiles: () => void; onClosed: () => void }

const SendSheet = ({ onPickFiles, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {(close) => {
            const run = (action: () => void) => {
                close()
                action()
            }
            return (
                <Host matchContents={{ vertical: true }} {...materialTheme}>
                    <Column verticalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
                        <ActionButton
                            isPrimary
                            icon={PhotosIcon}
                            label={messages.photosAndVideos}
                            onClick={() => run(onPickFiles)}
                        />
                        <ActionButton
                            icon={PasteIcon}
                            label={messages.pasteLink}
                            onClick={() => run(shareSheet.openClipboard)}
                        />
                    </Column>
                </Host>
            )
        }}
    </ContentSheet>
)

export default SendSheet
