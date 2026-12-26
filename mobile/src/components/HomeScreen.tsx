import AddIcon from "@expo/material-symbols/add_circle.xml"
import PasteIcon from "@expo/material-symbols/content_paste.xml"
import KeepIcon from "@expo/material-symbols/keep.xml"
import { Column, Host } from "@expo/ui/jetpack-compose"
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers"
import { Share, StyleSheet, View } from "react-native"
import ActionButton from "@/components/ActionButton"
import FeridinhaIcon from "@/components/FeridinhaIcon"
import { messages } from "@/i18n"
import shareSheet from "@/native/shareSheet"
import { materialTheme } from "@/theme"

const HomeScreen = () => (
    <>
        <View style={styles.logo}>
            <FeridinhaIcon size={120} />
        </View>
        <Host matchContents={{ vertical: true }} {...materialTheme}>
            <Column verticalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
                <ActionButton
                    isPrimary
                    icon={PasteIcon}
                    label={messages.pasteLink}
                    onClick={shareSheet.openClipboard}
                />
                <ActionButton
                    icon={KeepIcon}
                    label={messages.pin}
                    onClick={() => Share.share({ message: messages.pinHint })}
                />
                {shareSheet.canAddTile && (
                    <ActionButton icon={AddIcon} label={messages.addTile} onClick={shareSheet.addTile} />
                )}
            </Column>
        </Host>
    </>
)

const styles = StyleSheet.create({
    logo: { flex: 1, alignItems: "center", justifyContent: "center" },
})

export default HomeScreen
