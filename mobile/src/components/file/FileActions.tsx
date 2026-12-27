import { Analytics } from "app-analytics"
import { Device } from "app-device"
import { Transfers } from "app-transfers"
import RailButton from "@/components/file/RailButton"
import { messages } from "@/i18n"
import checkIcon from "@/icons/check.svg"
import copyIcon from "@/icons/copy.svg"
import linkIcon from "@/icons/link.svg"
import shareIcon from "@/icons/share.svg"
import type { SavedFile } from "@/import/types"
import { colors } from "@/theme/colors"

export type CopyTarget = "file" | "link"

type Props = {
    file: SavedFile
    copied?: CopyTarget
    onCopiedChange: (copied?: CopyTarget) => void
    onError: (hasError: boolean) => void
}

const FileActions = ({ file: { url, uri, mimeType }, copied, onCopiedChange, onError }: Props) => {
    const run = async (action: () => unknown, target?: CopyTarget) => {
        onError(false)
        onCopiedChange()
        try {
            await action()
            onCopiedChange(target)
            Analytics.capture("file_action", { action: target ?? "share", source: "sheet" })
        } catch (error) {
            reportError(error)
            onError(true)
        }
    }

    const isFileCopied = copied === "file"
    const isLinkCopied = copied === "link"

    return (
        <>
            <RailButton
                color={colors.purple}
                icon={isFileCopied ? checkIcon : copyIcon}
                label={isFileCopied ? messages.copied : messages.copyFile}
                onPress={() => run(() => Transfers.copyFile(uri, mimeType), "file")}
            />
            <RailButton
                color={isLinkCopied ? colors.purple : undefined}
                icon={isLinkCopied ? checkIcon : linkIcon}
                label={isLinkCopied ? messages.copied : messages.copyLink}
                onPress={() => run(() => Device.copyText(url), "link")}
            />
            <RailButton
                icon={shareIcon}
                label={messages.share}
                onPress={() => run(() => Transfers.shareFile(uri, mimeType))}
            />
        </>
    )
}

export default FileActions
