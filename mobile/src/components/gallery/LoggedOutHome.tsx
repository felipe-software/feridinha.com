import type { PickedFile } from "app-transfers"
import { useState } from "react"
import AnonymousSendSheet from "@/components/gallery/AnonymousSendSheet"
import LoggedOutMessage from "@/components/gallery/LoggedOutMessage"
import SendSheet from "@/components/gallery/SendSheet"
import HomeTabs from "@/components/tabs/HomeTabs"
import { messages } from "@/i18n"
import { pickFiles, type FileSource } from "@/sending/pickFiles"

const LoggedOutHome = () => {
    const [isChoosing, setIsChoosing] = useState(false)
    const [file, setFile] = useState<PickedFile>()

    const pick = async (source: FileSource) => setFile((await pickFiles(source, 1))[0])

    return (
        <>
            <HomeTabs sendLabel={messages.sendAnonymously} onSend={() => setIsChoosing(true)}>
                <LoggedOutMessage onSend={() => setIsChoosing(true)} />
            </HomeTabs>
            {isChoosing && <SendSheet onPick={pick} onClosed={() => setIsChoosing(false)} />}
            {file && <AnonymousSendSheet file={file} onClosed={() => setFile(undefined)} />}
        </>
    )
}

export default LoggedOutHome
