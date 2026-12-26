import useTokenStore from "@/hooks/useToken"
import { createContext, useContext } from "react"

export const ServerLoginContext = createContext(false)

export const useHasHydrated = () => useTokenStore((state) => state._hasHydrated)

export const useIsLoggedIn = () => {
    const token = useTokenStore((state) => state.token)
    const hasHydrated = useHasHydrated()
    const isLoggedInOnServer = useContext(ServerLoginContext)

    return hasHydrated ? Boolean(token) : isLoggedInOnServer
}

export const useDocumentData = <T>(data: T | undefined) => {
    const hasHydrated = useHasHydrated()
    return hasHydrated ? undefined : data
}
