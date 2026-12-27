import { LOGO, LOGO_CENTER, type PieceName, type Point } from "./logo"
import { EDGE_POINTS, followSpine, SPINE_STEPS, TURN, type Shape } from "./shapes"
import { measure, resample, tracePath } from "./tracePath"

export const LOGO_SCALE = 0.018
const PIECE_WIDTH = 281

const SPINES: Record<PieceName, { d: string; end: Point }> = {
    bar: { d: "M70 199.5H1119", end: [1119, 199] },
    stem: { d: "M385.5 850V330", end: [245, 315] },
    hook: { d: "M987 683.5H540A154.5 154.5 0 0 0 385.5 838V1290", end: [526, 1290] },
}

const toIconSpace = (points: Point[]) =>
    points.map(([x, y]): Point => [(x - LOGO_CENTER[0]) * LOGO_SCALE, (y - LOGO_CENTER[1]) * LOGO_SCALE])

const createSpine = (d: string): Shape => {
    const spine = toIconSpace(tracePath(d))
    const points = resample(spine, SPINE_STEPS + 1)
    const heading: number[] = []
    for (let i = 0; i < SPINE_STEPS; i++) {
        const [startX, startY] = points[i]!
        const [endX, endY] = points[i + 1]!
        const angle = Math.atan2(endY - startY, endX - startX)
        const previous = heading[i - 1] ?? angle
        heading.push(angle - TURN * Math.round((angle - previous) / TURN))
    }
    const [x, y] = points[SPINE_STEPS / 2]!
    return { heading, length: measure(spine).at(-1)!, x, y, opacity: 1, outline: [] }
}

const createUnbend = (spine: Shape) => {
    const at = followSpine(spine)
    const spinePoints = Array.from({ length: 481 }, (_, i) => {
        const along = (i / 480 - 0.5) * spine.length
        return { along, ...at(along) }
    })
    return ([px, py]: Point): Point => {
        const distance = (point: { x: number; y: number }) => (px - point.x) ** 2 + (py - point.y) ** 2
        const nearest = spinePoints.reduce((best, point) => (distance(point) < distance(best) ? point : best))
        const dx = px - nearest.x
        const dy = py - nearest.y
        const cos = Math.cos(nearest.angle)
        const sin = Math.sin(nearest.angle)
        return [nearest.along + dx * cos + dy * sin, dx * sin - dy * cos]
    }
}

const splitContour = (d: string, [x, y]: Point) => {
    const contour = tracePath(d)
    const distance = ([px, py]: Point) => (px - x) ** 2 + (py - y) ** 2
    const end = contour.reduce((best, point, i) => (distance(point) < distance(contour[best]!) ? i : best), 0)
    return [contour.slice(0, end + 1), contour.slice(end)]
}

const createPiece = (name: PieceName): Shape => {
    const spine = createSpine(SPINES[name].d)
    const unbend = createUnbend(spine)
    const sides = splitContour(LOGO[name].shape.d, SPINES[name].end)
    const outline = sides.flatMap((side) => toIconSpace(resample(side, EDGE_POINTS)).map(unbend))
    return { ...spine, outline }
}

const withWeight = (shape: Shape, weight: number, extraTop = 0): Shape => ({
    ...shape,
    outline: shape.outline.map(([along, across]) => [along > 0 ? along + extraTop : along, across * weight]),
})

export const createWeightedLogo = (weight: number): Record<PieceName, Shape> => ({
    bar: withWeight(createPiece("bar"), weight),
    stem: withWeight(createPiece("stem"), weight, (PIECE_WIDTH * LOGO_SCALE * (1 - weight)) / 2),
    hook: withWeight(createPiece("hook"), weight),
})
