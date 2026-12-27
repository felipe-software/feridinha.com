import { View } from "nitro-ui-renderer"
import GlyphButton from "@/components/ui/GlyphButton"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"
import checkIcon from "@/icons/solar/check-linear.svg"
import copyIcon from "@/icons/solar/copy-linear.svg"
import linkIcon from "@/icons/solar/link-minimalistic-linear.svg"
import shareIcon from "@/icons/solar/share-linear.svg"
import { usePhotoActions } from "@/photo/usePhotoActions"
import { colors } from "@/theme/colors"

const HEIGHT = 58

const PhotoActions = ({ upload }: { upload: Upload }) => {
    const { running, copied, copyFile, copyLink, share } = usePhotoActions(upload)
    const isFileCopied = copied === "file"
    const isLinkCopied = copied === "link"

    return (
        <View
            layout={{
                height: HEIGHT,
                flexDirection: "row",
                alignItems: "center",
                alignSelf: "center",
                gap: 12,
                paddingHorizontal: 8,
            }}
            style={{ background: colors.surface, cornerRadius: HEIGHT / 2 }}
        >
            <GlyphButton
                icon={isFileCopied ? checkIcon : copyIcon}
                label={isFileCopied ? messages.copied : messages.copyFile}
                isLoading={running === "file"}
                onPress={copyFile}
                color={isFileCopied ? colors.purple : undefined}
            />
            <GlyphButton
                icon={isLinkCopied ? checkIcon : linkIcon}
                label={isLinkCopied ? messages.copied : messages.copyLink}
                onPress={copyLink}
                color={isLinkCopied ? colors.purple : undefined}
            />
            <GlyphButton icon={shareIcon} label={messages.share} isLoading={running === "share"} onPress={share} />
        </View>
    )
}

export default PhotoActions
