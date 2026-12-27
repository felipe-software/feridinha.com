import { Android, type HybridObject } from "nitro-core"

export * from "#nitro/Login"

@Android({ language: "kotlin", implementation: { className: "HybridLogin" } })
export declare class Login extends HybridObject {
    static openBrowser(url: string): Promise<string | undefined>
    static openDiscord(url: string): Promise<string | undefined>
    static requestGoogleToken(clientId: string, nonce: string): Promise<string | undefined>
}
