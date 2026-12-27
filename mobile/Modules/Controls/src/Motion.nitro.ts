import { Android, type HybridObject } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"
import type { MotionSpring } from "./MotionSpring"
import type { MotionTarget } from "./MotionTarget"
import type { MotionTiming } from "./MotionTiming"

export * from "#nitro/Motion"

@Android({ language: "kotlin", implementation: { className: "HybridMotion" } })
export declare class Motion extends HybridObject {
    static set(view: View, target: MotionTarget): void
    static animate(view: View, target: MotionTarget, timing: MotionTiming, onEnd?: () => void): void
    static spring(view: View, target: MotionTarget, spring: MotionSpring, onEnd?: () => void): void
    static stop(view: View): void
    static copyScroll(from: View, to: View): void
}
