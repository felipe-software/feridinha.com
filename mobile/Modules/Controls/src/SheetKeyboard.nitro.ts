import { Android, type HybridObject } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"

export * from "#nitro/SheetKeyboard"

@Android({ language: "kotlin", implementation: { className: "HybridSheetKeyboard" } })
export declare class SheetKeyboard extends HybridObject {
    static open(view: View, onReady: () => void): void
    static close(view: View): void
}
