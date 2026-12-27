import { Android } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"
import type { TextEllipsis } from "./TextEllipsis"
import type { TextFamily } from "./TextFamily"
import type { TextRole } from "./TextRole"

export * from "#nitro/StyledText"

@Android({ language: "kotlin", implementation: { className: "HybridStyledText" } })
export declare class StyledText extends View {
    public constructor()

    static measureEms(text: string, family: TextFamily, weight: number): number

    text: string
    color: number
    family: TextFamily
    weight: number
    fontSize: number
    lineHeight?: number
    tracking: number
    maxScale: number
    lines: number
    ellipsis: TextEllipsis
    isCentered: boolean
    isBalanced: boolean
    isLive: boolean
    isPrivate: boolean
    shadowColor?: number
    role: TextRole
}
