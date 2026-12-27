import { processColor, registerView, viewPropsSetters, type ColorValue, type SharedViewProps } from "nitro-ui-renderer"
import { JellyTabBar as JellyTabBarView } from "./JellyTabBar.nitro"
import type { JellyTabItem } from "./JellyTabItem"

export type JellyTabBarProps = Omit<SharedViewProps, "children"> & {
    tabs: JellyTabItem[]
    selectedIndex: number
    accentColor: ColorValue
    activeContentColor: ColorValue
    inactiveContentColor: ColorValue
    outlineColor: ColorValue
    surfaceColor: ColorValue
    onTabPress?: (index: number) => void
}

declare module "nitro-ui-renderer" {
    interface ViewDefinitionMap {
        JellyTabBar: { view: JellyTabBarView; props: JellyTabBarProps }
    }
}

export const JellyTabBar = registerView("JellyTabBar", () => new JellyTabBarView(), {
    ...viewPropsSetters,
    tabs: (view, tabs) => {
        view.tabs = tabs
    },
    selectedIndex: (view, index) => {
        view.selectedIndex = index
    },
    accentColor: (view, color) => {
        view.accentColor = processColor(color)
    },
    activeContentColor: (view, color) => {
        view.activeContentColor = processColor(color)
    },
    inactiveContentColor: (view, color) => {
        view.inactiveContentColor = processColor(color)
    },
    outlineColor: (view, color) => {
        view.outlineColor = processColor(color)
    },
    surfaceColor: (view, color) => {
        view.surfaceColor = processColor(color)
    },
    onTabPress: (view, onTabPress) => {
        view.onTabPress = onTabPress
    },
})
