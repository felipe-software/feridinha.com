import CloseIcon from "@expo/material-symbols/close.xml"
import DeleteIcon from "@expo/material-symbols/delete.xml"
import { Column, Host } from "@expo/ui/jetpack-compose"
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers"
import { Text } from "react-native"
import ActionButton from "@/components/ActionButton"
import ContentSheet from "@/components/ContentSheet"
import { getMediaKind } from "@/history/mediaKind"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"
import { materialTheme } from "@/theme"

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
                    <Text
                        accessibilityRole="header"
                        maxFontSizeMultiplier={1.3}
                        className="font-sans text-[28px] leading-8.5 font-bold text-foreground"
                    >
                        {messages.deleteTitles[getMediaKind(upload.mimeType)]}
                    </Text>
                    <Host matchContents={{ vertical: true }} {...materialTheme}>
                        <Column verticalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
                            <ActionButton isPrimary icon={DeleteIcon} label={messages.delete} onClick={confirm} />
                            <ActionButton icon={CloseIcon} label={messages.cancel} onClick={close} />
                        </Column>
                    </Host>
                </>
            )
        }}
    </ContentSheet>
)

export default DeleteSheet
