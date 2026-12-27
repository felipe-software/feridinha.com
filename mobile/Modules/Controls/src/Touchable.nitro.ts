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
    isPrivate: boolean
    label?: string
    role?: TouchableRole
}
