import Cookies from "js-cookie"
import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import { SESSION_COOKIE } from "@/config/cookies"

const SESSION_COOKIE_DAYS = 30
const DEPRECATED_STORAGE_KEY = "token-storage"

interface TokenState {
    token: string | null
    setToken: (token: string | null) => void
    _hasHydrated: boolean
    setHasHydrated: (state: boolean) => void
}

const syncSessionCookie = (token: string | null) => {
    if (!token) {
        Cookies.remove(SESSION_COOKIE, { path: "/" })
        return
    }

    Cookies.set(SESSION_COOKIE, token, {
        path: "/",
        sameSite: "lax",
        secure: window.location.protocol === "https:",
        expires: SESSION_COOKIE_DAYS,
    })
}

const useTokenStore = create<TokenState>()(
    persist(
        (set) => ({
            token: null,
            setToken: (token) => {
                if (typeof window !== "undefined") syncSessionCookie(token)
                set(() => ({ token }))
            },
            _hasHydrated: false,
            setHasHydrated: (state) => set(() => ({ _hasHydrated: state })),
        }),
        {
            name: DEPRECATED_STORAGE_KEY,
            storage: createJSONStorage(() => localStorage),
            // skipHydration: true,
            onRehydrateStorage: () => (state) => {
                state?.setToken(Cookies.get(SESSION_COOKIE) ?? state.token)
                state?.setHasHydrated(true)
            },
        },
    ),
)

export const saveRenewedToken = (renewedToken: string) => {
    const { token, setToken } = useTokenStore.getState()
    const isCurrentSession = Boolean(token) && Cookies.get(SESSION_COOKIE) === token
    if (isCurrentSession) setToken(renewedToken)
}

export default useTokenStore
