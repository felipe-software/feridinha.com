import CheckIcon from "@expo/material-symbols/check.xml"
import CopyIcon from "@expo/material-symbols/content_copy.xml"
import LinkIcon from "@expo/material-symbols/link.xml"
import ShareIcon from "@expo/material-symbols/share.xml"
import { setStringAsync } from "expo-clipboard"
import { shareAsync } from "expo-sharing"
import RailButton from "@/components/RailButton"
import { messages } from "@/i18n"
import type { SavedFile } from "@/import/useSavedFile"
import shareSheet from "@/native/shareSheet"
import { colors } from "@/theme"

export type CopyTarget = "file" | "link"

type Props = {
    file: SavedFile
    copied?: CopyTarget
    onCopiedChange: (copied?: CopyTarget) => void
    onError: (hasError: boolean) => void
}

const FileActions = ({ file, copied, onCopiedChange, onError }: Props) => {
    const run = async (action: () => unknown, target?: CopyTarget) => {
        onError(false)
        onCopiedChange()
        try {
            await action()
            onCopiedChange(target)
        } catch {
            onError(true)
        }
    }

    const isFileCopied = copied === "file"
    const isLinkCopied = copied === "link"

    return (
        <>
            <RailButton
                color={colors.purple}
                icon={isFileCopied ? CheckIcon : CopyIcon}
                label={isFileCopied ? messages.copied : messages.copyFile}
                onClick={() => run(() => shareSheet.copyFile(file.uri), "file")}
            />
            <RailButton
                color={isLinkCopied ? colors.purple : undefined}
                icon={isLinkCopied ? CheckIcon : LinkIcon}
                label={isLinkCopied ? messages.copied : messages.copyLink}
                onClick={() => run(() => setStringAsync(file.url), "link")}
            />
            <RailButton
                icon={ShareIcon}
                label={messages.share}
                onClick={() => run(() => shareAsync(file.uri, { mimeType: file.mimeType }))}
            />
        </>
    )
}

export default FileActions
