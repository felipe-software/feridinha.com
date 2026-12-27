import { Device } from "app-device"
import FileSheet from "@/components/file/FileSheet"
import { useImport } from "@/import/useImport"
import { leaveSheet } from "@/launch/launch"

const ImportSheet = ({ sharedText }: { sharedText?: string }) => {
    const { state, retry } = useImport(sharedText)

    const openLogin = () => {
        if (state.status === "limit") Device.openApp(state.link)
    }

    return <FileSheet state={state} onRetry={retry} onLogin={openLogin} onClosed={leaveSheet} />
}

export default ImportSheet
