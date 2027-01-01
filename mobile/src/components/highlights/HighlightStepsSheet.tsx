import { View } from "nitro-ui-renderer"
import HighlightBadge from "@/components/highlights/HighlightBadge"
import HighlightStep from "@/components/highlights/HighlightStep"
import ContentSheet from "@/components/sheet/ContentSheet"
import SheetTitle from "@/components/sheet/SheetTitle"
import ActionButton from "@/components/ui/ActionButton"
import Icon from "@/components/ui/Icon"
import { messages } from "@/i18n"
import galleryIcon from "@/icons/solar/gallery-linear.svg"
import starIcon from "@/icons/solar/star-linear.svg"

const ICON_SIZE = 30

type Props = { onOpenGallery: () => void; onClosed: () => void }

const HighlightStepsSheet = ({ onOpenGallery, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {(close) => {
            const openGallery = () => {
                close()
                onOpenGallery()
            }
            return (
                <>
                    <SheetTitle text={messages.howItWorks} />
                    <View layout={{ gap: 18 }}>
                        <HighlightStep title={messages.openStep} text={messages.openStepText}>
                            <Icon image={galleryIcon} size={ICON_SIZE} />
                        </HighlightStep>
                        <HighlightStep title={messages.starStep} text={messages.starStepText}>
                            <Icon image={starIcon} size={ICON_SIZE} />
                        </HighlightStep>
                        <HighlightStep title={messages.sentStep} text={messages.sentStepText}>
                            <HighlightBadge name="highlight-sent" />
                        </HighlightStep>
                        <HighlightStep title={messages.pickedStep} text={messages.pickedStepText}>
                            <HighlightBadge name="highlight-picked" />
                        </HighlightStep>
                    </View>
                    <ActionButton isPrimary icon={galleryIcon} label={messages.openGallery} onPress={openGallery} />
                </>
            )
        }}
    </ContentSheet>
)

export default HighlightStepsSheet
