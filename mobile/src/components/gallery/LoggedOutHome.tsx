import type { PickedFile } from "app-transfers"
import { useSafeAreaInsets } from "nitro-ui-renderer"
import { useState } from "react"
import AnonymousSendSheet from "@/components/gallery/AnonymousSendSheet"
import HomeMessage from "@/components/gallery/HomeMessage"
import SendSheet from "@/components/gallery/SendSheet"
import HomeTabs from "@/components/tabs/HomeTabs"
import { getDockSpace } from "@/components/tabs/TabDock"
import ActionButton from "@/components/ui/ActionButton"
import { messages } from "@/i18n"
import loginIcon from "@/icons/solar/login-2-linear.svg"
import { goToStep } from "@/onboarding/step"
import { pickFiles, type FileSource } from "@/sending/pickFiles"

const LoggedOutHome = () => {
    const { bottom } = useSafeAreaInsets()
    const [isChoosing, setIsChoosing] = useState(false)
    const [file, setFile] = useState<PickedFile>()

    const pick = async (source: FileSource) => setFile((await pickFiles(source, 1))[0])

    return (
        <>
            <HomeTabs sendLabel={messages.sendAnonymously} onSend={() => setIsChoosing(true)}>
                <HomeMessage title={messages.loggedOutHistory} bottomSpace={getDockSpace(bottom)}>
                    <ActionButton isPrimary icon={loginIcon} label={messages.login} onPress={() => goToStep("login")} />
                </HomeMessage>
            </HomeTabs>
            {isChoosing && <SendSheet onPick={pick} onClosed={() => setIsChoosing(false)} />}
            {file && <AnonymousSendSheet file={file} onClosed={() => setFile(undefined)} />}
        </>
    )
}

export default LoggedOutHome
