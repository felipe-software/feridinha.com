import { useState } from "react"
import { logIn } from "@/auth/login"
import type { LoginProvider } from "@/auth/types"

export const useLogin = (onLogin: () => void) => {
    const [pendingProvider, setPendingProvider] = useState<LoginProvider>()
    const [hasError, setHasError] = useState(false)

    const enter = async (provider: LoginProvider) => {
        setHasError(false)
        setPendingProvider(provider)
        try {
            const isLoggedIn = await logIn(provider)
            if (isLoggedIn) onLogin()
        } catch (error) {
            reportError(error)
            setHasError(true)
        } finally {
            setPendingProvider(undefined)
        }
    }

    return { pendingProvider, hasError, enter }
}
