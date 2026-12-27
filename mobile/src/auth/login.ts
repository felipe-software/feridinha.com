import { Device } from "app-device"
import { readJson } from "@/api/readJson"
import { openBrowserLogin } from "@/auth/browserLogin"
import { openNativeLogin } from "@/auth/nativeLogin"
import { saveToken } from "@/auth/session"
import type { LoginAnswer, LoginProvider } from "@/auth/types"
import { API_URL } from "@/config"
import { startSession } from "@/history/store"

type TokenResponse = { success: true; data: { token: string } } | { success: false; error?: string }

const requestToken = async ({ path, body }: LoginAnswer) => {
    const response = await fetch(`${API_URL}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    })
    const result = await readJson<TokenResponse>(response)
    if (!result.success) throw new Error(result.error)
    return result.data.token
}

const requestAnswer = async (provider: LoginProvider, verifier: string) => {
    const native = await openNativeLogin(provider, verifier)
    return native.isAvailable ? native.answer : openBrowserLogin(provider, verifier)
}

const openSession = async (answer: LoginAnswer) => {
    saveToken(await requestToken(answer))
    startSession()
}

export const logIn = async (provider: LoginProvider) => {
    const verifier = Device.randomUUID() + Device.randomUUID()
    const answer = await requestAnswer(provider, verifier)
    if (!answer) return false

    await openSession(answer)
    return true
}

export const logInWithCode = (code: string) => openSession({ path: "/login/app/code", body: { code } })
