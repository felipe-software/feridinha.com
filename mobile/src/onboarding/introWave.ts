import type { ShapeFill } from "app-controls"
import { LOGO, type Point } from "@extension/logo"
import { clamp, smooth, TURN } from "@extension/shapes"
import { resample, tracePath } from "@extension/tracePath"
import { EASE } from "@/theme/motion"

export const LIFT = { duration: 1050, delay: 2000, curve: EASE.calm }
export const WAVE = { width: 392, above: 220, below: 56, hidden: 84 }
export const WAVE_DURATION = 1750

export const CLIMB = { duration: 1050, curve: EASE.calm }
export const EDGE = { height: 160, middle: 90, exit: 150, overlap: 2 }

const PULL = { duration: 1000, height: 84, reach: 105 }
const SINK = { delay: 1250, duration: 500, depth: 112 }

const BAND = 58
const SWING = { middle: -7.5, height: 33, length: 464 }
const CENTER_X = WAVE.width / 2
const CENTER_Y = (WAVE.below - WAVE.above) / 2
const COLUMNS = Array.from({ length: 56 }, (_, i) => i * 8 - 24)

const WHITE = 0xf8f8f8ff
const FADED_WHITE = 0xf8f8f873
const DARK = 0x111218ff

const PIECE_POINTS = 120
const STANDING_X = 350
const STANDING_SCALE = 0.05
const FEET: Point = [385, 1290]

const PIECES = [
    { path: LOGO.stem.shape.d, color: FADED_WHITE },
    { path: LOGO.bar.shape.d, color: WHITE },
    { path: LOGO.hook.shape.d, color: WHITE },
]

const tracePiece = (path: string) =>
    resample(tracePath(path), PIECE_POINTS).map(([x, y]): Point => [
        STANDING_X + (x - FEET[0]) * STANDING_SCALE,
        (y - FEET[1]) * STANDING_SCALE,
    ])

const getPhase = (x: number) => ((x - CENTER_X) * TURN) / SWING.length
const getRestingY = (x: number) => SWING.middle - SWING.height * Math.sin(getPhase(x))
const getRestingAngle = (x: number) => Math.atan(((-SWING.height * TURN) / SWING.length) * Math.cos(getPhase(x)))

export const placeOnWave = (offset: number) => {
    const x = CENTER_X + offset * Math.cos(getRestingAngle(CENTER_X + offset / 2))
    return { x, y: getRestingY(x), angle: (getRestingAngle(x) * 360) / TURN }
}

const toFill = (points: Point[], color: number, centerY = CENTER_Y): ShapeFill => ({
    points: points.flatMap(([x, y]) => [x - CENTER_X, y - centerY]),
    color,
})

const traceBand = (getY: (x: number) => number) => {
    const getSide = (distance: number) =>
        COLUMNS.map((x): Point => {
            const angle = Math.atan2(getY(x + 1) - getY(x - 1), 2)
            return [x + Math.sin(angle) * distance, getY(x) - Math.cos(angle) * distance]
        })
    return [...getSide(BAND / 2), ...getSide(-BAND / 2).reverse()]
}

export const createWaveEdge = () => {
    const getY = (x: number) => EDGE.middle + getRestingY(x)
    const crest = COLUMNS.map((x): Point => [x, getY(x)])
    const sheet: Point[] = [...crest, [COLUMNS.at(-1)!, 0], [COLUMNS[0]!, 0]]
    return [toFill(sheet, DARK, EDGE.height / 2), toFill(traceBand(getY), WHITE, EDGE.height / 2)]
}

export const createIntroWave = () => {
    const pieces = PIECES.map(({ path, color }) => ({ points: tracePiece(path), color }))

    return (time: number) => {
        const pull = PULL.height * Math.sin(Math.PI * clamp(time / PULL.duration)) ** 2
        const getY = (x: number) => getRestingY(x) - pull * Math.exp(-(((x - STANDING_X) / PULL.reach) ** 2))

        const sink = SINK.depth * smooth(clamp((time - SINK.delay) / SINK.duration))
        const feetY = getY(STANDING_X) - BAND / 2 + 1 + sink
        const crest = COLUMNS.map((x): Point => [x, getY(x)])

        return [
            ...pieces.map(({ points, color }) => toFill(points.map(([x, y]): Point => [x, y + feetY]), color)),
            toFill([...crest, [COLUMNS.at(-1)!, WAVE.below], [COLUMNS[0]!, WAVE.below]], DARK),
            toFill(traceBand(getY), WHITE),
        ]
    }
}
