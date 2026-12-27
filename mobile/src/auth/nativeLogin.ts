import { CryptoDigestAlgorithm, CryptoEncoding, digestStringAsync, randomUUID } from "expo-crypto"
import type { LoginAnswer, LoginProvider } from "@/auth/login"
import { API_URL } from "@/config"
import shareSheet from "@/native/shareSheet"

type GoogleOptions = { clientId: string }
type DiscordOptions = { clientId: string; redirectUri: string }
type OptionsResponse = { data: { google: GoogleOptions | null; discord: DiscordOptions | null } }

const requestOptions = async () => {
    const response = await fetch(`${API_URL}/login/app/native`)
    if (!response.ok) throw new Error("This API has no native login")
    const { data }: OptionsResponse = await response.json()
    return data
}

const openGoogle = async ({ clientId }: GoogleOptions, verifier: string) =>
    shareSheet.openGoogleLogin(clientId, await digestStringAsync(CryptoDigestAlgorithm.SHA256, verifier))

const toBase64Url = (base64: string) => base64.replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "")

const openDiscord = async ({ clientId, redirectUri }: DiscordOptions, verifier: string) => {
    const digest = await digestStringAsync(CryptoDigestAlgorithm.SHA256, verifier, {
        encoding: CryptoEncoding.BASE64,
    })
    const state = randomUUID()
    const query = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "identify",
        state,
        code_challenge: toBase64Url(digest),
        code_challenge_method: "S256",
    })
    const result = await shareSheet.openDiscordLogin(`discord://action/oauth2/authorize?${query}`)
    if (!result) return null

    const params = new URL(result).searchParams
    if (params.get("state") !== state) return null
    return params.get("code")
}

const requestCredential = async (provider: LoginProvider, verifier: string) => {
    if (provider === "twitch") return undefined
    const { google, discord } = await requestOptions()
    if (provider === "google") return google ? openGoogle(google, verifier) : undefined
    return discord ? openDiscord(discord, verifier) : undefined
}

export const openNativeLogin = async (provider: LoginProvider, verifier: string): Promise<LoginAnswer | undefined> => {
    const credential = await requestCredential(provider, verifier).catch(() => undefined)
    if (!credential) return credential === undefined ? undefined : null
    return { path: "/login/app/native", body: { provider, credential, verifier } }
}
