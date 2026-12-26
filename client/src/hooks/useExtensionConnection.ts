import useTokenStore from "@/hooks/useToken"
import { useEffect, useState } from "react"

const ANSWER_TIMEOUT = 600

export type ExtensionSettings = { autoCopy: boolean; autoDownload: boolean; autoOpen: boolean }

const saveSettings = (settings: ExtensionSettings) =>
    document.dispatchEvent(new CustomEvent("feridinha:settings", { detail: JSON.stringify(settings) }))

const useExtensionConnection = () => {
    const token = useTokenStore((state) => state.token)
    const [status, setStatus] = useState<"checking" | "connected" | "missing">("checking")

    const [settings, setSettings] = useState<ExtensionSettings | null>(null)

    useEffect(() => {
        const handleConnected = (event: Event) => {
            setStatus("connected")
            const { detail } = event as CustomEvent<string | undefined>
            if (detail) setSettings(JSON.parse(detail))
        }
        document.addEventListener("feridinha:connected", handleConnected)
        document.dispatchEvent(new Event("feridinha:connect"))
        const timer = setTimeout(
            () => setStatus((current) => (current === "checking" ? "missing" : current)),
            ANSWER_TIMEOUT,
        )
        return () => {
            document.removeEventListener("feridinha:connected", handleConnected)
            clearTimeout(timer)
        }
    }, [token])

    return { status, settings, saveSettings }
}

export default useExtensionConnection
