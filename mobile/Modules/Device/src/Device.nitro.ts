import { Android, type HybridObject } from "nitro-core"
import type { DigestEncoding } from "./DigestEncoding"
import type { Launch } from "./Launch"

export * from "#nitro/Device"

@Android({ language: "kotlin", implementation: { className: "HybridDevice" } })
export declare class Device extends HybridObject {
    static readonly languageTag: string
    static readonly manufacturer: string
    static readonly canAddTile: boolean
    static readonly isMotionReduced: boolean

    static getLaunch(): Launch | undefined
    static setOnLaunch(listener: () => void): void
    static setOnBack(listener?: () => void): void
    static leave(): void
    static openClipboardSheet(): void
    static openSheet(link: string): void
    static openApp(loginLink?: string): void

    static addTile(): void
    static showToast(message: string): void
    static openUrl(url: string): void
    static shareText(text: string): void
    static readClipboard(): string
    static copyText(text: string): void

    static randomUUID(): string
    static sha256(text: string, encoding: DigestEncoding): string
}
