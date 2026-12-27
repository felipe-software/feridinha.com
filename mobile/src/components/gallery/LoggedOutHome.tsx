import type { PickedFile } from "app-transfers"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useState } from "react"
import AnonymousSendSheet from "@/components/gallery/AnonymousSendSheet"
import HomeMessage from "@/components/gallery/HomeMessage"
import SendSheet from "@/components/gallery/SendSheet"
import ActionButton from "@/components/ui/ActionButton"
import { messages } from "@/i18n"
import addIcon from "@/icons/add.svg"
import loginIcon from "@/icons/login.svg"
import { goToStep } from "@/onboarding/step"
import { pickFiles } from "@/sending/pickFiles"
import { FILL } from "@/theme/layout"

const BOTTOM_SPACE = 16

const LoggedOutHome = ({ top }: { top: number }) => {
    const { bottom } = useSafeAreaInsets()
    const [isChoosing, setIsChoosing] = useState(false)
    const [file, setFile] = useState<PickedFile>()

    const pick = async () => setFile((await pickFiles(1))[0])

    return (
        <>
            <View layout={{ ...FILL, top }}>
                <HomeMessage title={messages.loggedOutHistory} bottomSpace={bottom + BOTTOM_SPACE}>
                    <View layout={{ gap: 8 }}>
                        <ActionButton
                            isPrimary
                            icon={loginIcon}
                            label={messages.login}
                            onPress={() => goToStep("login")}
                        />
                        <ActionButton
                            icon={addIcon}
                            label={messages.sendAnonymously}
                            onPress={() => setIsChoosing(true)}
                        />
                    </View>
                </HomeMessage>
            </View>
            {isChoosing && <SendSheet onPickFiles={pick} onClosed={() => setIsChoosing(false)} />}
            {file && <AnonymousSendSheet file={file} onClosed={() => setFile(undefined)} />}
        </>
    )
}

export default LoggedOutHome
