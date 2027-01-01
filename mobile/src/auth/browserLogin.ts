import { Device } from "app-device"
import { Login } from "app-login"
import type { LoginAnswer, LoginProvider } from "@/auth/types"
import { API_URL } from "@/config"

export const requestBrowserTicket = async (url: string) => {
    const result = await Login.openBrowser(url)
    if (!result) return undefined

    const params = new URL(result).searchParams
    if (params.get("error") === "oauth_access_denied") return undefined

    const ticket = params.get("ticket")
    if (!ticket) throw new Error("The login has no ticket")
    return ticket
}

export const openBrowserLogin = async (provider: LoginProvider, verifier: string): Promise<LoginAnswer | undefined> => {
    const challenge = Device.sha256(verifier, "hex")
    const ticket = await requestBrowserTicket(`${API_URL}/login/${provider}/redirect?challenge=${challenge}`)
    return ticket ? { path: "/login/app/complete", body: { ticket, verifier } } : undefined
}
