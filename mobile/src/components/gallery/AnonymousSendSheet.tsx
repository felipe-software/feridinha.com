import type { PickedFile } from "app-transfers"
import { useCallback } from "react"
import { useScreen } from "@/analytics/useScreen"
import FileSheet from "@/components/file/FileSheet"
import type { LoadFile } from "@/import/types"
import { useSavedFile } from "@/import/useSavedFile"
import { goToStep } from "@/onboarding/step"
import { sendFile } from "@/sending/sendFile"

type Props = { file: PickedFile; onClosed: () => void }

const AnonymousSendSheet = ({ file, onClosed }: Props) => {
    useScreen("Anonymous upload")

    const load = useCallback<LoadFile>(
        async (onProgress) => {
            const { url, mimeType } = await sendFile(file, undefined, onProgress)
            return { url, uri: file.uri, mimeType }
        },
        [file],
    )
    const { state, retry } = useSavedFile(load)

    return <FileSheet state={state} onRetry={retry} onLogin={() => goToStep("login")} onClosed={onClosed} />
}

export default AnonymousSendSheet
