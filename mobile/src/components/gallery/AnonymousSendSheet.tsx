import { useCallback } from "react"
import FileSheet from "@/components/FileSheet"
import { useSavedFile, type LoadFile } from "@/import/useSavedFile"
import { goToStep } from "@/onboarding/step"
import type { PickedFile } from "@/sending/pickFiles"
import { sendFile } from "@/sending/sendFile"

type Props = { file: PickedFile; onClosed: () => void }

const AnonymousSendSheet = ({ file, onClosed }: Props) => {
    const load = useCallback<LoadFile>(
        async (onProgress) => {
            const { url, mimeType } = await sendFile(file, null, onProgress)
            return { url, uri: file.uri, mimeType }
        },
        [file],
    )
    const { state, retry } = useSavedFile(load)

    return <FileSheet state={state} onRetry={retry} onLogin={() => goToStep("login")} onClosed={onClosed} />
}

export default AnonymousSendSheet
