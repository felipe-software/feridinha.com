import { INSTALL_PATH } from "@/lib/links"
import { useEffect } from "react"

const useInstallPath = () => {
    useEffect(() => {
        const homePath = window.location.pathname.replace(/\/(extension(\/installed)?)?$/, "")
        const installPath = `${homePath}${INSTALL_PATH}`
        window.history.replaceState(null, "", installPath)

        return () => {
            const isStillOpen = window.location.pathname === installPath
            if (isStillOpen) window.history.replaceState(null, "", homePath || "/")
        }
    }, [])
}

export default useInstallPath
