import { Device } from "app-device"
import { useEffect } from "react"
import { useScreen } from "@/analytics/useScreen"
import FileSheet from "@/components/file/FileSheet"
import { useImport } from "@/import/useImport"
import { leaveSheet } from "@/launch/launch"
import { isPracticeText } from "@/onboarding/practiceFile"
import { markPracticed } from "@/onboarding/step"

const ImportSheet = ({ sharedText }: { sharedText?: string }) => {
    const { state, retry } = useImport(sharedText)
    const hasPracticed = state.status === "done" && isPracticeText(sharedText)

    useScreen("Share sheet")

    useEffect(() => {
        if (hasPracticed) markPracticed()
    }, [hasPracticed])

    const openLogin = () => {
        if (state.status === "limit") Device.openApp(state.link)
    }

    return <FileSheet state={state} onRetry={retry} onLogin={openLogin} onClosed={leaveSheet} />
}

export default ImportSheet
