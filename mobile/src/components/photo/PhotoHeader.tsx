import { View } from "nitro-ui-renderer"
import GlyphButton from "@/components/ui/GlyphButton"
import { messages } from "@/i18n"
import backIcon from "@/icons/solar/arrow-left-linear.svg"
import infoIcon from "@/icons/solar/info-circle-linear.svg"
import starIcon from "@/icons/solar/star-linear.svg"
import trashIcon from "@/icons/solar/trash-bin-minimalistic-linear.svg"
import { colors } from "@/theme/colors"

type Props = {
    top: number
    isOwn: boolean
    isDeleting: boolean
    onBack: () => void
    onSuggest?: () => void
    onDetails: () => void
    onDelete: () => void
}

const PhotoHeader = ({ top, isOwn, isDeleting, onBack, onSuggest, onDetails, onDelete }: Props) => (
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
        {isOwn && (
            <View
                layout={{ flexDirection: "row", paddingHorizontal: 6 }}
                style={{ background: colors.surface, cornerRadius: 24 }}
            >
                {onSuggest && <GlyphButton icon={starIcon} label={messages.suggest} onPress={onSuggest} />}
                <GlyphButton icon={infoIcon} label={messages.details} onPress={onDetails} />
                <GlyphButton icon={trashIcon} label={messages.delete} isLoading={isDeleting} onPress={onDelete} />
            </View>
        )}
    </View>
)

export default PhotoHeader
