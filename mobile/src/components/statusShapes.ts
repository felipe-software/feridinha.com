import { LOADERS } from "@extension/loaders"
import {
    arc,
    check,
    clamp,
    dot,
    line,
    middleHeading,
    mix,
    overshoot,
    smooth,
    toPath,
    TURN,
    type Easing,
    type PieceName,
    type Point,
    type Shape,
} from "@extension/shapes"

type Rgb = [red: number, green: number, blue: number]
type Result = "done" | "limit" | "error"
export type Status = "loading" | Result
export type LoaderColors = Record<PieceName, string>

const PIECES: PieceName[] = ["bar", "stem", "hook"]
const LOADER_COLORS: Record<PieceName, Rgb> = {
    bar: [177, 58, 236],
    stem: [207, 134, 234],
    hook: [145, 48, 196],
}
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
    done: { disc: LOADER_COLORS.bar, mark: WHITE, hook: CHECK },
    limit: { disc: WHITE, mark: LOADER_COLORS.bar, hook: ARROW_HEAD, stem: ARROW_SHAFT },
    error: { disc: ERROR_COLOR, mark: WHITE, hook: EXCLAMATION, stem: EXCLAMATION_DOT },
}

export const RESULT_DURATION = 0.8

export const pickLoaderPoses = () => LOADERS[Math.floor(Math.random() * LOADERS.length)]!.poses(1)

const at = (time: number, start: number, duration: number, ease: Easing) => ease(clamp((time - start) / duration))

const mixColors = (from: Rgb, to: Rgb, amount: number) =>
    `rgb(${from.map((channel, i) => Math.round(mix(channel, to[i]!, amount)))})`

const mixShapes = (from: Shape, to: Shape, amount: number): Shape => {
    const turn = Math.round((middleHeading(from) - middleHeading(to)) / TURN) * TURN
    return {
        heading: to.heading.map((angle, i) => mix(from.heading[i]!, angle + turn, amount)),
        length: Math.max(0.02, mix(from.length, to.length, amount)),
        x: mix(from.x, to.x, amount),
        y: mix(from.y, to.y, amount),
        opacity: mix(from.opacity, to.opacity, clamp(amount)),
        outline: to.outline.map(([along, across], i): Point => [
            mix(from.outline[i]![0], along, amount),
            mix(from.outline[i]![1], across, amount),
        ]),
    }
}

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

export const drawStatus = (
    poses: ReturnType<typeof pickLoaderPoses>,
    status: Status,
    time: number,
    resultTime: number,
    loaderColors?: LoaderColors,
) =>
    PIECES.map((name) => {
        const loader = poses[name](time)
        if (status === "loading") {
            const fill = loaderColors?.[name] ?? `rgb(${LOADER_COLORS[name]})`
            return { name, d: toPath(loader), fill, opacity: loader.opacity }
        }
        const { disc, mark } = RESULTS[status]
        const shape = toResult(name, loader, resultTime, status)
        const tint = at(resultTime, 0.2, 0.25, smooth)
        const fill = mixColors(LOADER_COLORS[name], name === "bar" ? disc : mark, tint)
        return { name, d: toPath(shape), fill, opacity: shape.opacity }
    })
