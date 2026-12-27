import { randomUUID } from "expo-crypto"
import { openBrowserLogin } from "@/auth/browserLogin"
import { openNativeLogin } from "@/auth/nativeLogin"
import { saveToken } from "@/auth/session"
import { API_URL } from "@/config"
import { startSession } from "@/history/store"

export type LoginProvider = "twitch" | "google" | "discord"
export type LoginAnswer = { path: string; body: Record<string, string> } | null

type TokenResponse = { success: true; data: { token: string } } | { success: false; error?: string }

const requestToken = async ({ path, body }: NonNullable<LoginAnswer>) => {
    const response = await fetch(`${API_URL}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    })
    const result: TokenResponse = await response.json()
    if (!result.success) throw new Error(result.error)
    return result.data.token
}

export const logIn = async (provider: LoginProvider) => {
    const verifier = randomUUID() + randomUUID()
    const nativeAnswer = await openNativeLogin(provider, verifier)
    const answer = nativeAnswer === undefined ? await openBrowserLogin(provider, verifier) : nativeAnswer
    if (!answer) return false

    await saveToken(await requestToken(answer))
    startSession()
    return true
}
