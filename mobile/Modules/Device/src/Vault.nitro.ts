import { Android, type HybridObject } from "nitro-core"

export * from "#nitro/Vault"

@Android({ language: "kotlin", implementation: { className: "HybridVault" } })
export declare class Vault extends HybridObject {
    static has(key: string): boolean
    static read(key: string): string | undefined
    static write(key: string, value: string): void
    static remove(key: string): void
}
