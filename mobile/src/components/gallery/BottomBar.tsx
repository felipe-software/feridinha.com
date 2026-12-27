import AddIcon from "@expo/material-symbols/add.xml"
import { Host } from "@expo/ui/jetpack-compose"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import ActionButton from "@/components/ActionButton"
import AccountButton from "@/components/gallery/AccountButton"
import { messages } from "@/i18n"
import { materialTheme } from "@/theme"

const BUTTON_HEIGHT = 56
const EDGE_SPACE = 12
const FADE_SPACE = 40

export const getBarSpace = (bottomInset: number) => FADE_SPACE + BUTTON_HEIGHT + EDGE_SPACE + bottomInset

type Props = { accountImage?: string; onSend: () => void; onAccount: () => void }

const BottomBar = ({ accountImage, onSend, onAccount }: Props) => {
    const { bottom } = useSafeAreaInsets()
    return (
        <View
            pointerEvents="box-none"
            className="absolute inset-x-0 bottom-0 flex-row items-center gap-2 bg-linear-to-t from-base-dark from-40% to-base-dark/0 px-3"
            style={{ paddingTop: FADE_SPACE, paddingBottom: bottom + EDGE_SPACE }}
        >
            <View className="flex-1">
                <Host matchContents={{ vertical: true }} {...materialTheme}>
                    <ActionButton isPrimary icon={AddIcon} label={messages.send} onClick={onSend} />
                </Host>
            </View>
            <AccountButton image={accountImage} onPress={onAccount} />
        </View>
    )
}

export default BottomBar
