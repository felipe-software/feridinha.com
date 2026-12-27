import { Device } from "app-device"
import { Login } from "app-login"
import { readJson } from "@/api/readJson"
import type { LoginAnswer, LoginProvider } from "@/auth/types"
import { API_URL } from "@/config"

type GoogleOptions = { clientId: string }
type DiscordOptions = { clientId: string; redirectUri: string }
type OptionsResponse = { data: { google: GoogleOptions | null; discord: DiscordOptions | null } }

export type NativeLogin = { isAvailable: false } | { isAvailable: true; answer?: LoginAnswer }

const UNAVAILABLE: NativeLogin = { isAvailable: false }

const requestOptions = async () => {
    const response = await fetch(`${API_URL}/login/app/native`)
    if (!response.ok) throw new Error("This API has no native login")
    const { data } = await readJson<OptionsResponse>(response)
    return data
}

const openDiscord = async ({ clientId, redirectUri }: DiscordOptions, verifier: string) => {
    const state = Device.randomUUID()
    const query = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "identify",
        state,
        code_challenge: Device.sha256(verifier, "base64url"),
        code_challenge_method: "S256",
    })
    const result = await Login.openDiscord(`discord://action/oauth2/authorize?${query}`)
    if (!result) return undefined

    const params = new URL(result).searchParams
    if (params.get("state") !== state) return undefined
    return params.get("code") ?? undefined
}

const finish = (provider: LoginProvider, verifier: string, credential?: string): NativeLogin => {
    if (!credential) return { isAvailable: true }
    return { isAvailable: true, answer: { path: "/login/app/native", body: { provider, credential, verifier } } }
}

const open = async (provider: LoginProvider, verifier: string): Promise<NativeLogin> => {
    if (provider === "twitch") return UNAVAILABLE
    const { google, discord } = await requestOptions()
    if (provider === "google") {
        if (!google) return UNAVAILABLE
        const nonce = Device.sha256(verifier, "hex")
        return finish(provider, verifier, await Login.requestGoogleToken(google.clientId, nonce))
    }
    if (!discord) return UNAVAILABLE
    return finish(provider, verifier, await openDiscord(discord, verifier))
}

export const openNativeLogin = (provider: LoginProvider, verifier: string) =>
    open(provider, verifier).catch(() => UNAVAILABLE)
