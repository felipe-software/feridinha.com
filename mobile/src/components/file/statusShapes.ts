import type { ShapeFill } from "app-controls"
import { LOADERS } from "@extension/loaders"
import { PIECE_COLORS, type PieceName } from "@extension/logo"
import {
    arc,
    check,
    clamp,
    dot,
    followSpine,
    line,
    mix,
    mixShapes,
    overshoot,
    smooth,
    TURN,
    type Easing,
    type Shape,
} from "@extension/shapes"

type Rgb = [red: number, green: number, blue: number]
type Result = "done" | "limit" | "error"
export type Status = "loading" | Result
export type LoaderPoses = ReturnType<typeof pickLoaderPoses>

const PIECES: PieceName[] = ["bar", "stem", "hook"]
const ERROR_COLOR: Rgb = [229, 72, 77]
const WHITE: Rgb = [248, 248, 248]

const bend = (shape: Shape, angle: number): Shape => ({
    ...shape,
    heading: shape.heading.map((_, i, { length }) => (i < length / 2 ? -angle : angle)),
})

const UP = -Math.PI / 2
const RING = arc(UP, TURN, 9.2, 2.6)
const DISC = arc(UP, TURN, 5.3, 10.6)
const CHECK = check()
const EXCLAMATION = line(Math.PI / 2, 5, 0, -2.2, 2.9)
const EXCLAMATION_DOT = dot(0, 4.7, 3.1)
const ARROW_SHAFT = line(UP, 9, 0, 0.4, 2.9)
const ARROW_HEAD = bend(line(0, 10.5, 0, -4.6, 2.9), Math.PI / 4)

const RESULTS: Record<Result, { disc: Rgb; mark: Rgb; hook: Shape; stem?: Shape }> = {
    done: { disc: PIECE_COLORS.bar, mark: WHITE, hook: CHECK },
    limit: { disc: WHITE, mark: PIECE_COLORS.bar, hook: ARROW_HEAD, stem: ARROW_SHAFT },
    error: { disc: ERROR_COLOR, mark: WHITE, hook: EXCLAMATION, stem: EXCLAMATION_DOT },
}

export const RESULT_DURATION = 0.8

export const pickLoaderPoses = () => LOADERS[Math.floor(Math.random() * LOADERS.length)]!.poses(1)

const at = (time: number, start: number, duration: number, ease: Easing) => ease(clamp((time - start) / duration))

const mixColors = (from: Rgb, to: Rgb, amount: number) =>
    from.map((channel, i) => Math.round(mix(channel, to[i]!, amount))) as Rgb

const toColor = ([red, green, blue]: Rgb, opacity: number) =>
    ((red << 24) | (green << 16) | (blue << 8) | Math.round(clamp(opacity) * 255)) >>> 0

const toPoints = (shape: Shape) => {
    const locate = followSpine(shape)
    const points: number[] = []
    shape.outline.forEach(([along, across]) => {
        const { x, y, angle } = locate(along)
        points.push(x + Math.sin(angle) * across, y - Math.cos(angle) * across)
    })
    return points
}

const toFill = (shape: Shape, color: Rgb): ShapeFill => ({
    points: toPoints(shape),
    color: toColor(color, shape.opacity),
})

const toResult = (name: PieceName, shape: Shape, time: number, result: Result): Shape => {
    const { hook, stem } = RESULTS[result]
    if (name === "bar") {
        const ring = mixShapes(shape, RING, at(time, 0, 0.3, smooth))
        return time < 0.3 ? ring : mixShapes(RING, DISC, at(time, 0.3, 0.24, overshoot))
    }
    if (name === "hook") return mixShapes(shape, hook, at(time, 0.2, 0.4, overshoot))
    if (stem) return mixShapes(shape, stem, at(time, 0.2, 0.34, overshoot))
    return { ...mixShapes(shape, dot(0, 0, 5), at(time, 0, 0.3, smooth)), opacity: 1 - at(time, 0.05, 0.25, smooth) }
}

export const drawStatus = (poses: LoaderPoses, status: Status, time: number, resultTime: number) =>
    PIECES.map((name) => {
        const loader = poses[name](time)
        if (status === "loading") return toFill(loader, PIECE_COLORS[name])
        const { disc, mark } = RESULTS[status]
        const tint = at(resultTime, 0.2, 0.25, smooth)
        const color = mixColors(PIECE_COLORS[name], name === "bar" ? disc : mark, tint)
        return toFill(toResult(name, loader, resultTime, status), color)
    })
