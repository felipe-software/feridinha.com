import AddIcon from "@expo/material-symbols/add_circle.xml"
import PasteIcon from "@expo/material-symbols/content_paste.xml"
import HelpIcon from "@expo/material-symbols/help.xml"
import KeepIcon from "@expo/material-symbols/keep.xml"
import LoginIcon from "@expo/material-symbols/login.xml"
import { Column, Host } from "@expo/ui/jetpack-compose"
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"
import { Share, View } from "react-native"
import { hasToken } from "@/auth/session"
import ActionButton from "@/components/ActionButton"
import FeridinhaIcon from "@/components/FeridinhaIcon"
import { messages } from "@/i18n"
import shareSheet from "@/native/shareSheet"
import { goToStep } from "@/onboarding/step"
import { materialTheme } from "@/theme"

const HomeScreen = () => {
    const [isLoggedIn] = useState(hasToken)
    return (
        <>
            <View className="flex-1 items-center justify-center">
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
                    {!isLoggedIn && (
                        <ActionButton icon={LoginIcon} label={messages.login} onClick={() => goToStep("login")} />
                    )}
                    <ActionButton
                        icon={KeepIcon}
                        label={messages.pin}
                        onClick={() => Share.share({ message: messages.pinHint })}
                    />
                    {shareSheet.canAddTile && (
                        <ActionButton icon={AddIcon} label={messages.addTile} onClick={shareSheet.addTile} />
                    )}
                    <ActionButton icon={HelpIcon} label={messages.howToUse} onClick={() => goToStep("button")} />
                </Column>
            </Host>
        </>
    )
}

export default HomeScreen
