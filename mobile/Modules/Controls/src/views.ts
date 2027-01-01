import { processColor, registerView, viewPropsSetters, type ColorValue, type SharedViewProps } from "nitro-ui-renderer"
import { Loader as LoaderView } from "./Loader.nitro"
import { Reveal as RevealView } from "./Reveal.nitro"
import { Shapes as ShapesView } from "./Shapes.nitro"
import type { ShapeFill } from "./ShapeFill"
import { StyledText as StyledTextView } from "./StyledText.nitro"
import type { TextEllipsis } from "./TextEllipsis"
import type { TextFamily } from "./TextFamily"
import type { TextRole } from "./TextRole"
import { Touchable as TouchableView } from "./Touchable.nitro"
import type { TouchableRole } from "./TouchableRole"

type LeafProps = Omit<SharedViewProps, "children">

export type TouchableProps = SharedViewProps & {
    onPress?: () => void
    ripple?: ColorValue
    blocksTouches?: boolean
    isDisabled?: boolean
    isSelected?: boolean
    isInvisible?: boolean
    label?: string
    role?: TouchableRole
}

export type StyledTextProps = LeafProps & {
    text: string
    color?: ColorValue
    family?: TextFamily
    weight?: number
    fontSize: number
    lineHeight?: number
    tracking?: number
    maxScale?: number
    lines?: number
    ellipsis?: TextEllipsis
    isCentered?: boolean
    isBalanced?: boolean
    isLive?: boolean
    shadowColor?: ColorValue
    role?: TextRole
}

export type RevealProps = SharedViewProps & { isRevealed: boolean; originX: number; originY: number }
export type ShapesProps = LeafProps & { unitsWide: number; fills?: ShapeFill[] }
export type LoaderProps = LeafProps & { color: ColorValue }

declare module "nitro-ui-renderer" {
    interface ViewDefinitionMap {
        Touchable: { view: TouchableView; props: TouchableProps }
        StyledText: { view: StyledTextView; props: StyledTextProps }
        Reveal: { view: RevealView; props: RevealProps }
        Shapes: { view: ShapesView; props: ShapesProps }
        Loader: { view: LoaderView; props: LoaderProps }
    }
}

const toColor = (color?: ColorValue) => (color === undefined ? undefined : processColor(color))

export const Touchable = registerView("Touchable", () => new TouchableView(), {
    ...viewPropsSetters,
    onPress: (view, onPress) => {
        view.onPress = onPress
    },
    ripple: (view, color) => {
        view.rippleColor = toColor(color)
    },
    blocksTouches: (view, isBlocking) => {
        view.blocksTouches = isBlocking ?? false
    },
    isDisabled: (view, isDisabled) => {
        view.isDisabled = isDisabled ?? false
    },
    isSelected: (view, isSelected) => {
        view.isSelected = isSelected ?? false
    },
    isInvisible: (view, isInvisible) => {
        view.isInvisible = isInvisible ?? false
    },
    label: (view, label) => {
        view.label = label
    },
    role: (view, role) => {
        view.role = role
    },
})

export const StyledText = registerView("StyledText", () => new StyledTextView(), {
    ...viewPropsSetters,
    text: (view, text) => {
        view.text = text
    },
    color: (view, color) => {
        view.color = processColor(color ?? 0xf8f8f8ff)
    },
    family: (view, family) => {
        view.family = family ?? "inter"
    },
    weight: (view, weight) => {
        view.weight = weight ?? 600
    },
    fontSize: (view, size) => {
        view.fontSize = size
    },
    lineHeight: (view, height) => {
        view.lineHeight = height
    },
    tracking: (view, tracking) => {
        view.tracking = tracking ?? 0
    },
    maxScale: (view, scale) => {
        view.maxScale = scale ?? 0
    },
    lines: (view, lines) => {
        view.lines = lines ?? 0
    },
    ellipsis: (view, ellipsis) => {
        view.ellipsis = ellipsis ?? "tail"
    },
    isCentered: (view, isCentered) => {
        view.isCentered = isCentered ?? false
    },
    isBalanced: (view, isBalanced) => {
        view.isBalanced = isBalanced ?? false
    },
    isLive: (view, isLive) => {
        view.isLive = isLive ?? false
    },
    shadowColor: (view, color) => {
        view.shadowColor = toColor(color)
    },
    role: (view, role) => {
        view.role = role ?? "text"
    },
})

export const Reveal = registerView("Reveal", () => new RevealView(), {
    ...viewPropsSetters,
    isRevealed: (view, isRevealed) => {
        view.isRevealed = isRevealed
    },
    originX: (view, x) => {
        view.originX = x
    },
    originY: (view, y) => {
        view.originY = y
    },
})

export const Shapes = registerView("Shapes", () => new ShapesView(), {
    ...viewPropsSetters,
    unitsWide: (view, units) => {
        view.unitsWide = units
    },
    fills: (view, fills) => {
        view.fills = fills ?? []
    },
})

export const Loader = registerView("Loader", () => new LoaderView(), {
    ...viewPropsSetters,
    color: (view, color) => {
        view.color = processColor(color)
    },
})
