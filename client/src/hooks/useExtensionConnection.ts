import useTokenStore from "@/hooks/useToken"
import { useEffect, useState } from "react"

const ANSWER_TIMEOUT = 600

const useExtensionConnection = () => {
    const token = useTokenStore((state) => state.token)
    const [status, setStatus] = useState<"checking" | "connected" | "missing">("checking")

    useEffect(() => {
        const handleConnected = () => setStatus("connected")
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

    return status
}

export default useExtensionConnection
