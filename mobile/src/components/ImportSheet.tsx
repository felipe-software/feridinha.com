import { BackHandler } from "react-native"
import { requestLogin } from "@/auth/loginRequest"
import FileSheet from "@/components/FileSheet"
import { useImport } from "@/import/useImport"
import shareSheet from "@/native/shareSheet"
import { isPracticeText } from "@/onboarding/practiceFile"
import { finishPractice } from "@/onboarding/step"

const ImportSheet = ({ sharedText }: { sharedText?: string }) => {
    const { state, retry } = useImport(sharedText)

    const openLogin = () => {
        if (state.status !== "limit") return
        requestLogin(state.link)
        shareSheet.openApp()
    }

    const leave = () => {
        if (state.status === "done" && isPracticeText(sharedText)) finishPractice()
        BackHandler.exitApp()
    }

    return <FileSheet state={state} onRetry={retry} onLogin={openLogin} onClosed={leave} />
}

export default ImportSheet
