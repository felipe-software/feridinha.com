import RefreshIcon from "@expo/material-symbols/refresh.xml"
import { Column, RNHostView, Text } from "@expo/ui/jetpack-compose"
import { fillMaxWidth, padding } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"
import ActionButton from "@/components/ActionButton"
import FeridinhaIcon from "@/components/FeridinhaIcon"
import FileActions from "@/components/FileActions"
import { messages } from "@/i18n"
import { useImport } from "@/import/useImport"

const ImportPanel = ({ sharedText }: { sharedText?: string }) => {
    const { state, retry } = useImport(sharedText)
    const [actionError, setActionError] = useState<string>()
    const isError = state.status === "error"
    const title = isError ? state.message : messages[state.status]

    return (
        <Column
            horizontalAlignment="center"
            verticalArrangement={{ spacedBy: 8 }}
            modifiers={[fillMaxWidth(), padding(16, 0, 16, 16)]}
        >
            <RNHostView matchContents>
                <FeridinhaIcon status={actionError ? "error" : state.status} size={64} />
            </RNHostView>
            <Text style={{ typography: "titleLarge", textAlign: "center" }} modifiers={[padding(0, 8, 0, 16)]}>
                {actionError ?? title}
            </Text>
            {isError && state.canRetry && (
                <ActionButton isPrimary icon={RefreshIcon} label={messages.retry} onClick={retry} />
            )}
            {!isError && (
                <FileActions file={state.status === "done" ? state.file : undefined} onError={setActionError} />
            )}
        </Column>
    )
}

export default ImportPanel
