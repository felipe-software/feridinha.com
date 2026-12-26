import { useState } from "react"
import { logIn, type LoginProvider } from "@/auth/login"

export const useLogin = (onLogin: () => void) => {
    const [pendingProvider, setPendingProvider] = useState<LoginProvider>()
    const [hasError, setHasError] = useState(false)

    const enter = async (provider: LoginProvider) => {
        setHasError(false)
        setPendingProvider(provider)
        try {
            const isLoggedIn = await logIn(provider)
            if (isLoggedIn) onLogin()
        } catch {
            setHasError(true)
        } finally {
            setPendingProvider(undefined)
        }
    }

    return { pendingProvider, hasError, enter }
}
