import CheckIcon from "@expo/material-symbols/check.xml"
import DownloadIcon from "@expo/material-symbols/download.xml"
import LinkIcon from "@expo/material-symbols/link.xml"
import ShareIcon from "@expo/material-symbols/share.xml"
import { Row } from "@expo/ui/jetpack-compose"
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers"
import { setStringAsync } from "expo-clipboard"
import { useState } from "react"
import ActionButton from "@/components/ActionButton"
import { messages } from "@/i18n"
import { PermissionError, saveToGallery, shareFile } from "@/import/deviceFile"
import type { ImportedFile } from "@/import/importPost"

type Props = { file?: ImportedFile; onError: (message?: string) => void }

const FileActions = ({ file, onError }: Props) => {
    const [isBusy, setIsBusy] = useState(false)
    const [isSaved, setIsSaved] = useState(false)

    const run = async (action: (file: ImportedFile) => Promise<unknown>) => {
        if (!file) return
        setIsBusy(true)
        onError()
        try {
            await action(file)
        } catch (error) {
            onError(error instanceof PermissionError ? messages.noPermission : messages.downloadError)
        }
        setIsBusy(false)
    }

    const save = () =>
        run(async (file) => {
            await saveToGallery(file)
            setIsSaved(true)
        })

    const isEnabled = !!file && !isBusy

    return (
        <>
            <ActionButton
                isPrimary
                icon={isSaved ? CheckIcon : DownloadIcon}
                label={isSaved ? messages.saved : messages.save}
                enabled={isEnabled && !isSaved}
                onClick={save}
            />
            <Row horizontalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
                <ActionButton
                    isShared
                    icon={LinkIcon}
                    label={messages.copy}
                    enabled={!!file}
                    onClick={() => run(({ url }) => setStringAsync(url))}
                />
                <ActionButton
                    isShared
                    icon={ShareIcon}
                    label={messages.share}
                    enabled={isEnabled}
                    onClick={() => run(shareFile)}
                />
            </Row>
        </>
    )
}

export default FileActions
