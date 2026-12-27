"use client"

import ExtensionModal from "@/components/ExtensionModal"
import { useModalStore } from "@/hooks/useModalStore"
import useTokenStore from "@/hooks/useToken"
import { LOGIN_RETURN_PATH_KEY } from "@/lib/oauth"
import { useSearchParams } from "next/navigation"
import { useEffect } from "react"

const ExtensionModalOpener = () => {
    const isRequested = useSearchParams().has("extension")
    const token = useTokenStore((state) => state.token)
    const hasHydrated = useTokenStore((state) => state._hasHydrated)
    const setModalPage = useModalStore((state) => state.setPage)

    useEffect(() => {
        if (!isRequested || !hasHydrated) return
        setModalPage({ jsx: <ExtensionModal /> })
        if (token) {
            sessionStorage.removeItem(LOGIN_RETURN_PATH_KEY)
            return
        }
        sessionStorage.setItem(LOGIN_RETURN_PATH_KEY, "/?extension")
        return () => sessionStorage.removeItem(LOGIN_RETURN_PATH_KEY)
    }, [isRequested, hasHydrated, token, setModalPage])

    return null
}

export default ExtensionModalOpener
