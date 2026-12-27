import { memo } from "react"
import { Pressable } from "react-native"
import UploadThumb from "@/components/gallery/UploadThumb"
import { getMediaKind } from "@/history/mediaKind"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"
import { colors } from "@/theme"

const RIPPLE = { color: colors.listMuted, foreground: true }

type Props = { upload: Upload; onOpen: (upload: Upload) => void }

const UploadCell = ({ upload, onOpen }: Props) => (
    <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${messages[getMediaKind(upload.mimeType)]} ${upload.name}`}
        android_ripple={RIPPLE}
        onPress={() => onOpen(upload)}
        className="absolute inset-0 overflow-hidden bg-base"
    >
        <UploadThumb upload={upload} hasDuration />
    </Pressable>
)

export default memo(UploadCell)
