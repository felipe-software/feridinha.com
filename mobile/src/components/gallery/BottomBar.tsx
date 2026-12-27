import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import AccountButton from "@/components/gallery/AccountButton"
import ActionButton from "@/components/ui/ActionButton"
import { messages } from "@/i18n"
import addIcon from "@/icons/add.svg"
import { colors, fade } from "@/theme/colors"

const BUTTON_HEIGHT = 56
const EDGE_SPACE = 12
const FADE_SPACE = 40

export const getBarSpace = (bottomInset: number) => FADE_SPACE + BUTTON_HEIGHT + EDGE_SPACE + bottomInset

type Props = { accountImage?: string; onSend: () => void; onAccount: () => void }

const BottomBar = ({ accountImage, onSend, onAccount }: Props) => {
    const { bottom } = useSafeAreaInsets()
    return (
        <View
            layout={{
                position: "absolute",
                right: 0,
                bottom: 0,
                left: 0,
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                paddingTop: FADE_SPACE,
                paddingHorizontal: 12,
                paddingBottom: bottom + EDGE_SPACE,
            }}
            style={{
                background: {
                    type: "linear-gradient",
                    colors: [fade(colors.baseDark, 0), colors.baseDark, colors.baseDark],
                    locations: [0, 0.6, 1],
                },
            }}
        >
            <View layout={{ flex: 1 }}>
                <ActionButton isPrimary icon={addIcon} label={messages.send} onPress={onSend} />
            </View>
            <AccountButton image={accountImage} onPress={onAccount} />
        </View>
    )
}

export default BottomBar
