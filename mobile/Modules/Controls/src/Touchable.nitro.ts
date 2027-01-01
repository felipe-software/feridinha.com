import { Android } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"
import type { TouchableRole } from "./TouchableRole"

export * from "#nitro/Touchable"

@Android({ language: "kotlin", implementation: { className: "HybridTouchable" } })
export declare class Touchable extends View {
    public constructor()

    onPress?: () => void
    rippleColor?: number
    blocksTouches: boolean
    isDisabled: boolean
    isSelected: boolean
    isInvisible: boolean
    label?: string
    role?: TouchableRole

    scrollIntoView(margin: number): void
}
