import useTokenStore from "@/hooks/useToken"
import { createContext, useContext } from "react"

export interface ServerSession {
    isLoggedIn: boolean
    readableLimit: number | null
}

export const GUEST_SESSION: ServerSession = { isLoggedIn: false, readableLimit: null }

export const ServerSessionContext = createContext<ServerSession>(GUEST_SESSION)

export const useServerSession = () => useContext(ServerSessionContext)

export const useHasHydrated = () => useTokenStore((state) => state._hasHydrated)

export const useIsLoggedIn = () => {
    const token = useTokenStore((state) => state.token)
    const hasHydrated = useHasHydrated()
    const serverSession = useServerSession()

    return hasHydrated ? Boolean(token) : serverSession.isLoggedIn
}

export const useDocumentData = <T>(data: T | undefined) => {
    const hasHydrated = useHasHydrated()
    return hasHydrated ? undefined : data
}
