import { Android, type HybridObject } from "nitro-core"

export * from "#nitro/Documents"

@Android({ language: "kotlin", implementation: { className: "HybridDocuments" } })
export declare class Documents extends HybridObject {
    static read(name: string): string | undefined
    static write(name: string, text: string): void
    static remove(name: string): boolean
    static getVersion(name: string): number
}
