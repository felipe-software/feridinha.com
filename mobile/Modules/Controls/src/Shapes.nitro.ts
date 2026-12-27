import { Android } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"
import type { ShapeFill } from "./ShapeFill"

export * from "#nitro/Shapes"

@Android({ language: "kotlin", implementation: { className: "HybridShapes" } })
export declare class Shapes extends View {
    public constructor()

    unitsWide: number
    fills: ShapeFill[]
}
