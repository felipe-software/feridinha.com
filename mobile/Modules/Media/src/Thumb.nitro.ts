import { Android } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"
import type { MediaFile } from "./MediaFile"

export * from "#nitro/Thumb"

@Android({ language: "kotlin", implementation: { className: "HybridThumb" } })
export declare class Thumb extends View {
    public constructor()

    file?: MediaFile
    group?: string
    hasDuration: boolean
    attempt: number
    isSelected: boolean
    onPress?: () => void
    onLongPress?: () => void
}
