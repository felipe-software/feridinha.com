import { EXTENSION_COOKIE } from "@/config/cookies"
import useExtensionConnection from "@/hooks/useExtensionConnection"
import Cookies from "js-cookie"
import { useEffect } from "react"

const COOKIE_DAYS = 365

const useExtensionCookie = () => {
    const { status } = useExtensionConnection()

    useEffect(() => {
        if (status === "connected") {
            Cookies.set(EXTENSION_COOKIE, "true", { path: "/", sameSite: "lax", expires: COOKIE_DAYS })
        }
        if (status === "missing") Cookies.remove(EXTENSION_COOKIE, { path: "/" })
    }, [status])
}

export default useExtensionCookie
