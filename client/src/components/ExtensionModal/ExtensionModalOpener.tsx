"use client"

import ExtensionModal from "@/components/ExtensionModal"
import { useModalStore } from "@/hooks/useModalStore"
import useTokenStore from "@/hooks/useToken"
import { EXTENSION_PATH } from "@/lib/links"
import { LOGIN_RETURN_PATH_KEY } from "@/lib/oauth"
import { useEffect } from "react"

const ExtensionModalOpener = () => {
    const token = useTokenStore((state) => state.token)
    const hasHydrated = useTokenStore((state) => state._hasHydrated)
    const setModalPage = useModalStore((state) => state.setPage)

    useEffect(() => {
        if (!hasHydrated) return
        setModalPage({ jsx: <ExtensionModal /> })
        if (token) {
            sessionStorage.removeItem(LOGIN_RETURN_PATH_KEY)
            return
        }
        sessionStorage.setItem(LOGIN_RETURN_PATH_KEY, EXTENSION_PATH)
        return () => sessionStorage.removeItem(LOGIN_RETURN_PATH_KEY)
    }, [hasHydrated, token, setModalPage])

    return null
}

export default ExtensionModalOpener
