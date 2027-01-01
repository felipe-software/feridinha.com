import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import ContentSheet from "@/components/sheet/ContentSheet"
import SheetTitle from "@/components/sheet/SheetTitle"
import ActionButton from "@/components/ui/ActionButton"
import { messages } from "@/i18n"
import starIcon from "@/icons/solar/star-linear.svg"
import hiddenIcon from "@/icons/solar/user-linear.svg"

type Props = { onSend: (isNameHidden: boolean) => void; onClosed: () => void }

const SuggestSheet = ({ onSend, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {(close) => {
            const send = (isNameHidden: boolean) => {
                close()
                onSend(isNameHidden)
            }
            return (
                <>
                    <SheetTitle text={messages.suggest} />
                    <StyledText text={messages.suggestText} fontSize={15} lineHeight={22} maxScale={1.3} />
                    <View layout={{ gap: 8 }}>
                        <ActionButton
                            isPrimary
                            icon={starIcon}
                            label={messages.suggestWithName}
                            onPress={() => send(false)}
                        />
                        <ActionButton
                            icon={hiddenIcon}
                            label={messages.suggestWithoutName}
                            onPress={() => send(true)}
                        />
                    </View>
                </>
            )
        }}
    </ContentSheet>
)

export default SuggestSheet
