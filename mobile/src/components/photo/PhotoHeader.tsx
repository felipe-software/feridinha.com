import { View } from "react-native"
import GlyphButton from "@/components/GlyphButton"
import { messages } from "@/i18n"
import { glyphs } from "@/icons/glyphs"
import { HEADER_HEIGHT } from "@/photo/photoFrame"

type Props = {
    top: number
    isDeleting: boolean
    onBack: () => void
    onDetails: () => void
    onDelete: () => void
}

const PhotoHeader = ({ top, isDeleting, onBack, onDetails, onDelete }: Props) => (
    <View
        pointerEvents="box-none"
        className="absolute inset-x-0 flex-row items-center justify-between px-3"
        style={{ top, height: HEADER_HEIGHT }}
    >
        <GlyphButton shape={glyphs.back} label={messages.back} onPress={onBack} className="bg-surface" />
        <View className="flex-row rounded-full bg-surface px-1.5">
            <GlyphButton shape={glyphs.info} label={messages.details} onPress={onDetails} />
            <GlyphButton shape={glyphs.trash} label={messages.delete} isLoading={isDeleting} onPress={onDelete} />
        </View>
    </View>
)

export default PhotoHeader
