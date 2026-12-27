import { Android } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"

export * from "#nitro/Reveal"

@Android({ language: "kotlin", implementation: { className: "HybridReveal" } })
export declare class Reveal extends View {
    public constructor()

    isRevealed: boolean
    originX: number
    originY: number
}
