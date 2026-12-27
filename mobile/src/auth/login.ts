import { CryptoDigestAlgorithm, digestStringAsync, randomUUID } from "expo-crypto"
import { saveToken } from "@/auth/session"
import { API_URL } from "@/config"
import { startSession } from "@/history/store"
import shareSheet from "@/native/shareSheet"

export type LoginProvider = "twitch" | "google" | "discord"

type TokenResponse = { success: true; data: { token: string } } | { success: false; error?: string }

const requestToken = async (ticket: string, verifier: string) => {
    const response = await fetch(`${API_URL}/login/app/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket, verifier }),
    })
    const body: TokenResponse = await response.json()
    if (!body.success) throw new Error(body.error)
    return body.data.token
}

export const logIn = async (provider: LoginProvider) => {
    const verifier = randomUUID() + randomUUID()
    const challenge = await digestStringAsync(CryptoDigestAlgorithm.SHA256, verifier)
    const result = await shareSheet.openLogin(`${API_URL}/login/${provider}/redirect?challenge=${challenge}`)
    if (!result) return false

    const params = new URL(result).searchParams
    if (params.get("error") === "oauth_access_denied") return false

    const ticket = params.get("ticket")
    if (!ticket) throw new Error("The login has no ticket")
    await saveToken(await requestToken(ticket, verifier))
    startSession()
    return true
}
