import { Android } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"

export * from "#nitro/Picture"

@Android({ language: "kotlin", implementation: { className: "HybridPicture" } })
export declare class Picture extends View {
    public constructor()

    uri?: string
    isPixelArt: boolean
    onReady?: (ratio: number) => void
    onFail?: () => void
}
