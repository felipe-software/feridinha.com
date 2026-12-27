import { View } from "nitro-ui-renderer"
import GlyphButton from "@/components/ui/GlyphButton"
import { messages } from "@/i18n"
import backIcon from "@/icons/back.svg"
import infoIcon from "@/icons/info.svg"
import trashIcon from "@/icons/trash.svg"
import { colors } from "@/theme/colors"

type Props = {
    top: number
    isDeleting: boolean
    onBack: () => void
    onDetails: () => void
    onDelete: () => void
}

const PhotoHeader = ({ top, isDeleting, onBack, onDetails, onDelete }: Props) => (
    <View
        layout={{
            position: "absolute",
            top,
            right: 0,
            left: 0,
            height: 56,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 12,
        }}
    >
        <GlyphButton icon={backIcon} label={messages.back} onPress={onBack} color={colors.surface} />
        <View
            layout={{ flexDirection: "row", paddingHorizontal: 6 }}
            style={{ background: colors.surface, cornerRadius: 24 }}
        >
            <GlyphButton icon={infoIcon} label={messages.details} onPress={onDetails} />
            <GlyphButton icon={trashIcon} label={messages.delete} isLoading={isDeleting} onPress={onDelete} />
        </View>
    </View>
)

export default PhotoHeader
