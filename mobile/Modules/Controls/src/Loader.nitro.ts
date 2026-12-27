import { Android } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"

export * from "#nitro/Loader"

@Android({ language: "kotlin", implementation: { className: "HybridLoader" } })
export declare class Loader extends View {
    public constructor()

    color: number
}
