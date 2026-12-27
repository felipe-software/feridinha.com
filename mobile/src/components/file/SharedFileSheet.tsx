import { Device } from "app-device"
import { useCallback, useEffect } from "react"
import FileSheet from "@/components/file/FileSheet"
import { sendSharedFile } from "@/import/sendSharedFile"
import type { LoadFile } from "@/import/types"
import { useSavedFile } from "@/import/useSavedFile"
import { leaveSheet } from "@/launch/launch"
import { isPracticeFile } from "@/onboarding/practiceFile"
import { markPracticed } from "@/onboarding/step"

const SharedFileSheet = ({ uri }: { uri: string }) => {
    const load = useCallback<LoadFile>((onProgress) => sendSharedFile(uri, onProgress), [uri])
    const { state, retry } = useSavedFile(load)
    const hasPracticed = state.status === "done" && isPracticeFile(uri)

    useEffect(() => {
        if (hasPracticed) markPracticed()
    }, [hasPracticed])

    return <FileSheet state={state} onRetry={retry} onLogin={() => Device.openApp(uri)} onClosed={leaveSheet} />
}

export default SharedFileSheet
