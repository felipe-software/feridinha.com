import { CryptoDigestAlgorithm, digestStringAsync } from "expo-crypto"
import type { LoginAnswer, LoginProvider } from "@/auth/login"
import { API_URL } from "@/config"
import shareSheet from "@/native/shareSheet"

export const openBrowserLogin = async (provider: LoginProvider, verifier: string): Promise<LoginAnswer> => {
    const challenge = await digestStringAsync(CryptoDigestAlgorithm.SHA256, verifier)
    const result = await shareSheet.openLogin(`${API_URL}/login/${provider}/redirect?challenge=${challenge}`)
    if (!result) return null

    const params = new URL(result).searchParams
    if (params.get("error") === "oauth_access_denied") return null

    const ticket = params.get("ticket")
    if (!ticket) throw new Error("The login has no ticket")
    return { path: "/login/app/complete", body: { ticket, verifier } }
}
