import { Android } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"
import type { JellyTabItem } from "./JellyTabItem"

export * from "#nitro/JellyTabBar"

@Android({ language: "kotlin", implementation: { className: "HybridJellyTabBar" } })
export declare class JellyTabBar extends View {
    public constructor()

    tabs: JellyTabItem[]
    selectedIndex: number
    accentColor: number
    activeContentColor: number
    inactiveContentColor: number
    outlineColor: number
    surfaceColor: number
    onTabPress?: (index: number) => void
}
