import { View } from "react-native"
import GlyphButton from "@/components/GlyphButton"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"
import { glyphs } from "@/icons/glyphs"
import { ACTIONS_HEIGHT } from "@/photo/photoFrame"
import { usePhotoActions } from "@/photo/usePhotoActions"

const PhotoActions = ({ upload }: { upload: Upload }) => {
    const { running, copied, copyFile, copyLink, share } = usePhotoActions(upload)
    const isFileCopied = copied === "file"
    const isLinkCopied = copied === "link"

    return (
        <View
            className="flex-row items-center gap-3 self-center rounded-full bg-surface px-2"
            style={{ height: ACTIONS_HEIGHT }}
        >
            <GlyphButton
                shape={isFileCopied ? glyphs.check : glyphs.copy}
                label={isFileCopied ? messages.copied : messages.copyFile}
                isLoading={running === "file"}
                onPress={copyFile}
                className={isFileCopied ? "bg-purple" : ""}
            />
            <GlyphButton
                shape={isLinkCopied ? glyphs.check : glyphs.link}
                label={isLinkCopied ? messages.copied : messages.copyLink}
                onPress={copyLink}
                className={isLinkCopied ? "bg-purple" : ""}
            />
            <GlyphButton
                shape={glyphs.share}
                label={messages.share}
                isLoading={running === "share"}
                onPress={share}
            />
        </View>
    )
}

export default PhotoActions
