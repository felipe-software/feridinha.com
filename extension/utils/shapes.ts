export type Point = [number, number]
export type Easing = (progress: number) => number
export type PieceName = "bar" | "stem" | "hook"

export type Shape = {
    heading: number[]
    length: number
    x: number
    y: number
    opacity: number
    outline: Point[]
}

const SVG_NAMESPACE = "http://www.w3.org/2000/svg"
export const TURN = Math.PI * 2
const SPINE_STEPS = 48
const EDGE_POINTS = 64
const CAP_POINTS = 10
const LOGO_SCALE = 0.018
const LOGO_CENTER: Point = [594.5, 674.5]
const LOGO_BAR_WIDTH = 281 * LOGO_SCALE

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
export const clamp = (value: number) => Math.min(1, Math.max(0, value))
export const smooth: Easing = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2)
export const slowDown: Easing = (p) => 1 - (1 - p) ** 3
export const overshoot: Easing = (p) => 1 + 2.3 * (p - 1) ** 3 + 1.3 * (p - 1) ** 2
export const middleHeading = ({ heading }: Shape) => (heading[SPINE_STEPS / 2 - 1]! + heading[SPINE_STEPS / 2]!) / 2

export const createPath = (d = "") => {
    const path = document.createElementNS(SVG_NAMESPACE, "path")
    path.setAttribute("d", d)
    return path
}

// A shape is a bendable stroke: a spine (heading along it) and an outline in [along, across] units.
const followSpine = ({ heading, length, x, y }: Shape) => {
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

const samplePath = (d: string, count: number) => {
    const path = createPath(d)
    const total = path.getTotalLength()
    return Array.from({ length: count }, (_, i): Point => {
        const { x, y } = path.getPointAtLength((total * i) / (count - 1))
        return [(x - LOGO_CENTER[0]) * LOGO_SCALE, (y - LOGO_CENTER[1]) * LOGO_SCALE]
    })
}

const createLogoShape = (spine: string, left: string, right: string): Shape => {
    const length = createPath(spine).getTotalLength() * LOGO_SCALE
    const points = samplePath(spine, SPINE_STEPS + 1)
    const heading: number[] = []
    for (let i = 0; i < SPINE_STEPS; i++) {
        const [startX, startY] = points[i]!
        const [endX, endY] = points[i + 1]!
        const angle = Math.atan2(endY - startY, endX - startX)
        const previous = heading[i - 1] ?? angle
        heading.push(angle - TURN * Math.round((angle - previous) / TURN))
    }
    const [x, y] = points[SPINE_STEPS / 2]!
    const shape: Shape = { heading, length, x, y, opacity: 1, outline: [] }

    const at = followSpine(shape)
    const spinePoints = Array.from({ length: 481 }, (_, i) => {
        const along = (i / 480 - 0.5) * length
        return { along, ...at(along) }
    })
    shape.outline = [...samplePath(left, EDGE_POINTS), ...samplePath(right, EDGE_POINTS)].map(([px, py]): Point => {
        const distance = (point: { x: number; y: number }) => (px - point.x) ** 2 + (py - point.y) ** 2
        const nearest = spinePoints.reduce((best, point) => (distance(point) < distance(best) ? point : best))
        const dx = px - nearest.x
        const dy = py - nearest.y
        const cos = Math.cos(nearest.angle)
        const sin = Math.sin(nearest.angle)
        return [nearest.along + dx * cos + dy * sin, dx * sin - dy * cos]
    })
    return shape
}

const createLogo = (): Record<PieceName, Shape> => ({
    bar: createLogoShape(
        "M70 199.5H1119",
        "M70 59H1057A62 62 0 0 1 1119 121V199",
        "M1119 199V340H351A281 281 0 0 1 70 59",
    ),
    stem: createLogoShape("M385.5 850V330", "M385 850H245V319", "M245 319A281 281 0 0 0 351 340H526V850H385"),
    hook: createLogoShape(
        "M987 683.5H540A154.5 154.5 0 0 0 385.5 838V1290",
        "M987 824H582A56 56 0 0 0 526 880V1290",
        "M526 1290A281 281 0 0 1 245 1009V824A281 281 0 0 1 526 543H706A281 281 0 0 1 987 824",
    ),
})

const withWeight = (shape: Shape, weight: number, extraTop = 0): Shape => ({
    ...shape,
    outline: shape.outline.map(([along, across]) => [along > 0 ? along + extraTop : along, across * weight]),
})

export const createWeightedLogo = (weight: number) => {
    const { bar, stem, hook } = createLogo()
    const gapUnderBar = (LOGO_BAR_WIDTH * (1 - weight)) / 2
    return {
        bar: withWeight(bar, weight),
        stem: withWeight(stem, weight, gapUnderBar),
        hook: withWeight(hook, weight),
    }
}
