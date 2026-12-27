import { Android } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"

export * from "#nitro/Video"

@Android({ language: "kotlin", implementation: { className: "HybridVideo" } })
export declare class Video extends View {
    public constructor()

    uri?: string
    onReady?: (ratio: number) => void
}
