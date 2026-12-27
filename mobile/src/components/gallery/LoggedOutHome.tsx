import AddIcon from "@expo/material-symbols/add.xml"
import LoginIcon from "@expo/material-symbols/login.xml"
import { Column, Host } from "@expo/ui/jetpack-compose"
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import ActionButton from "@/components/ActionButton"
import AnonymousSendSheet from "@/components/gallery/AnonymousSendSheet"
import HomeHeader from "@/components/gallery/HomeHeader"
import HomeMessage from "@/components/gallery/HomeMessage"
import SendSheet from "@/components/gallery/SendSheet"
import { messages } from "@/i18n"
import { goToStep } from "@/onboarding/step"
import { pickFiles, type PickedFile } from "@/sending/pickFiles"
import { materialTheme } from "@/theme"

const BOTTOM_SPACE = 16

const LoggedOutHome = () => {
    const { bottom } = useSafeAreaInsets()
    const [isChoosing, setIsChoosing] = useState(false)
    const [file, setFile] = useState<PickedFile>()

    const pick = async () => setFile((await pickFiles(false))[0])

    return (
        <>
            <HomeHeader />
            <HomeMessage title={messages.loggedOutHistory} bottomSpace={bottom + BOTTOM_SPACE}>
                <Host matchContents={{ vertical: true }} {...materialTheme}>
                    <Column verticalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
                        <ActionButton
                            isPrimary
                            icon={LoginIcon}
                            label={messages.login}
                            onClick={() => goToStep("login")}
                        />
                        <ActionButton
                            icon={AddIcon}
                            label={messages.sendAnonymously}
                            onClick={() => setIsChoosing(true)}
                        />
                    </Column>
                </Host>
            </HomeMessage>
            {isChoosing && <SendSheet onPickFiles={pick} onClosed={() => setIsChoosing(false)} />}
            {file && <AnonymousSendSheet file={file} onClosed={() => setFile(undefined)} />}
        </>
    )
}

export default LoggedOutHome
