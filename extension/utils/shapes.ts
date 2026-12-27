import type { Point } from "./logo"

export type Easing = (progress: number) => number

export type Shape = {
    heading: number[]
    length: number
    x: number
    y: number
    opacity: number
    outline: Point[]
}

export const TURN = Math.PI * 2
export const SPINE_STEPS = 48
export const EDGE_POINTS = 64
const CAP_POINTS = 10

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
export const clamp = (value: number) => Math.min(1, Math.max(0, value))
export const smooth: Easing = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2)
export const slowDown: Easing = (p) => 1 - (1 - p) ** 3
export const overshoot: Easing = (p) => 1 + 2.3 * (p - 1) ** 3 + 1.3 * (p - 1) ** 2
export const middleHeading = ({ heading }: Shape) => (heading[SPINE_STEPS / 2 - 1]! + heading[SPINE_STEPS / 2]!) / 2

// A shape is a bendable stroke: a spine (heading along it) and an outline in [along, across] units.
export const followSpine = ({ heading, length, x, y }: Shape) => {
    const step = length / SPINE_STEPS
    const points: Point[] = [[0, 0]]
    heading.forEach((angle, index) => {
        const [px, py] = points[index]!
        points.push([px + Math.cos(angle) * step, py + Math.sin(angle) * step])
    })
    const [middleX, middleY] = points[SPINE_STEPS / 2]!

    return (along: number) => {
        const position = (along / length + 0.5) * SPINE_STEPS
        const index = Math.min(SPINE_STEPS - 1, Math.max(0, Math.floor(position)))
        const rest = (position - index) * step
        const previous = Math.min(SPINE_STEPS - 2, Math.max(0, Math.floor(position - 0.5)))
        const angle = mix(heading[previous]!, heading[previous + 1]!, clamp(position - 0.5 - previous))
        const [px, py] = points[index]!
        return {
            x: x + px - middleX + Math.cos(heading[index]!) * rest,
            y: y + py - middleY + Math.sin(heading[index]!) * rest,
            angle,
        }
    }
}

export const toPath = (shape: Shape) => {
    const at = followSpine(shape)
    const points = shape.outline.map(([along, across]) => {
        const { x, y, angle } = at(along)
        const px = x + Math.sin(angle) * across
        const py = y - Math.cos(angle) * across
        return `${px.toFixed(3)} ${py.toFixed(3)}`
    })
    return `M${points.join("L")}Z`
}

export const getTurn = (from: Shape, to: Shape) => Math.round((middleHeading(from) - middleHeading(to)) / TURN) * TURN

export const mixShapes = (from: Shape, to: Shape, amount: number, turn = getTurn(from, to)): Shape => ({
    heading: to.heading.map((angle, i) => mix(from.heading[i]!, angle + turn, amount)),
    length: Math.max(0.02, mix(from.length, to.length, amount)),
    x: mix(from.x, to.x, amount),
    y: mix(from.y, to.y, amount),
    opacity: mix(from.opacity, to.opacity, clamp(amount)),
    outline: to.outline.map(([along, across], i): Point => [
        mix(from.outline[i]![0], along, amount),
        mix(from.outline[i]![1], across, amount),
    ]),
})

const capsule = (length: number, width: number) => {
    const radius = width / 2
    const flatPoints = EDGE_POINTS - 2 * CAP_POINTS
    const side: Point[] = []
    for (let i = 0; i < CAP_POINTS; i++) {
        const angle = ((Math.PI / 2) * i) / CAP_POINTS
        side.push([-length / 2 - Math.cos(angle) * radius, Math.sin(angle) * radius])
    }
    for (let i = 0; i < flatPoints; i++) {
        side.push([mix(-length / 2, length / 2, i / (flatPoints - 1)), radius])
    }
    for (let i = CAP_POINTS - 1; i >= 0; i--) {
        const angle = ((Math.PI / 2) * i) / CAP_POINTS
        side.push([length / 2 + Math.cos(angle) * radius, Math.sin(angle) * radius])
    }
    const otherSide = side.map(([along, across]): Point => [along, -across]).reverse()
    return [...side, ...otherSide]
}

const stroke = (
    headingAt: (position: number) => number,
    length: number,
    x: number,
    y: number,
    width: number,
): Shape => ({
    heading: Array.from({ length: SPINE_STEPS }, (_, i) => headingAt((i + 0.5) / SPINE_STEPS)),
    length,
    x,
    y,
    opacity: 1,
    outline: capsule(length, width),
})

export const line = (angle: number, length: number, x: number, y: number, width: number) =>
    stroke(() => angle, length, x, y, width)

export const dot = (x: number, y: number, width: number) => line(0, 0.02, x, y, width)

export const arc = (middle: number, sweep: number, radius: number, width: number) =>
    stroke(
        (position) => middle + (Math.sign(sweep) * Math.PI) / 2 + sweep * (position - 0.5),
        radius * Math.abs(sweep),
        radius * Math.cos(middle),
        radius * Math.sin(middle),
        width,
    )

export const check = () =>
    stroke((position) => mix(0.785, -0.855, clamp((position - 0.27) / 0.13)), 13, 0.35, 1.75, 2.9)
