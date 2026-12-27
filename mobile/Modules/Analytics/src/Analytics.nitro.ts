import { Android, type HybridObject } from "nitro-core"

export * from "#nitro/Analytics"

@Android({ language: "kotlin", implementation: { className: "HybridAnalytics" } })
export declare class Analytics extends HybridObject {
    static setUser(id?: string): void
    static showScreen(name: string): void
    static capture(event: string, properties: Record<string, string>): void
}
