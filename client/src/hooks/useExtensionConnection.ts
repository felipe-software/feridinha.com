import useTokenStore from "@/hooks/useToken"
import { useEffect, useState } from "react"

const useExtensionConnection = () => {
    const token = useTokenStore((state) => state.token)
    const [isConnected, setIsConnected] = useState(false)

    useEffect(() => {
        const handleConnected = () => setIsConnected(true)
        document.addEventListener("feridinha:connected", handleConnected)
        document.dispatchEvent(new Event("feridinha:connect"))
        return () => document.removeEventListener("feridinha:connected", handleConnected)
    }, [token])

    return isConnected
}

export default useExtensionConnection
