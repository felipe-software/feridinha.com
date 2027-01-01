import { sendJson } from "@/api/sendJson"
import { requestBrowserTicket } from "@/auth/browserLogin"
import { createVerifier } from "@/auth/createVerifier"
import { openNativeLogin } from "@/auth/nativeLogin"
import type { Identity, LoginProvider } from "@/auth/types"
import { reloadHistory } from "@/history/store"

type LinkAnswer =
    { kind: "linked" } | { kind: "merge_required"; ticket: string; accountToMerge: { identities: Identity[] } }

export type Merge = { ticket: string; identities: Identity[] }

const requestTicket = async (provider: LoginProvider) => {
    const native = await openNativeLogin(provider, createVerifier())
    if (native.isAvailable) {
        if (!native.answer) return undefined
        const { body } = native.answer
        const { ticket } = await sendJson<{ ticket: string }>("POST", "login/accounts/link/native", body)
        return ticket
    }
    const { redirectUrl } = await sendJson<{ redirectUrl: string }>("POST", `login/${provider}/link`, { client: "app" })
    return requestBrowserTicket(redirectUrl)
}

export const linkAccount = async (provider: LoginProvider): Promise<Merge | undefined> => {
    const ticket = await requestTicket(provider)
    if (!ticket) return undefined
    const answer = await sendJson<LinkAnswer>("POST", "login/accounts/link/complete", { ticket })
    if (answer.kind === "merge_required") {
        return { ticket: answer.ticket, identities: answer.accountToMerge.identities }
    }
    await reloadHistory()
}

export const mergeAccounts = async (ticket: string) => {
    await sendJson("POST", "login/accounts/merge/complete", { ticket })
    await reloadHistory()
}

export const setPrimaryAccount = async (provider: LoginProvider) => {
    await sendJson("PUT", "login/accounts/primary", { provider })
    await reloadHistory()
}

export const unlinkAccount = async (provider: LoginProvider) => {
    await sendJson("DELETE", `login/accounts/${provider}`)
    await reloadHistory()
}
