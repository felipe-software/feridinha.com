import type { Point } from "./logo"

type Curve = (progress: number) => Point

const STEPS = 48
const VALUES_PER_STEP: Record<string, number> = { H: 1, V: 1, A: 7, Z: 1 }

const mixPoints = ([fromX, fromY]: Point, [toX, toY]: Point, amount: number): Point => [
    fromX + (toX - fromX) * amount,
    fromY + (toY - fromY) * amount,
]

const straight =
    (from: Point, to: Point): Curve =>
    (progress) =>
        mixPoints(from, to, progress)

const arc = ([x, y]: Point, radius: number, isClockwise: boolean, [endX, endY]: Point): Curve => {
    const halfX = (endX - x) / 2
    const halfY = (endY - y) / 2
    const half = Math.hypot(halfX, halfY)
    const direction = isClockwise ? 1 : -1
    const reach = (direction * Math.sqrt(Math.max(0, radius ** 2 - half ** 2))) / half
    const centerX = x + halfX - halfY * reach
    const centerY = y + halfY + halfX * reach
    const start = Math.atan2(y - centerY, x - centerX)
    const sweep = direction * 2 * Math.asin(Math.min(1, half / radius))
    return (progress) => {
        const angle = start + sweep * progress
        return [centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius]
    }
}

export const tracePath = (d: string) => {
    const points: Point[] = []
    for (const [, command, rest] of d.matchAll(/([MHVAZ])([^MHVAZ]*)/g)) {
        const values = (rest!.match(/-?[\d.]+/g) ?? []).map(Number)
        const first = points[0] ?? [values[0]!, values[1]!]
        if (command === "M") {
            points.push(first)
            continue
        }
        const size = VALUES_PER_STEP[command!]!
        for (let i = 0; i < Math.max(size, values.length); i += size) {
            const from = points.at(-1)!
            const [value, , , , sweep, endX, endY] = values.slice(i, i + size) as [number, ...number[]]
            const curves: Record<string, () => Curve> = {
                H: () => straight(from, [value, from[1]]),
                V: () => straight(from, [from[0], value]),
                A: () => arc(from, value, sweep === 1, [endX!, endY!]),
                Z: () => straight(from, first),
            }
            const curve = curves[command!]!()
            for (let step = 1; step <= STEPS; step++) points.push(curve(step / STEPS))
        }
    }
    return points
}

export const measure = (points: Point[]) => {
    const distances = [0]
    for (let i = 1; i < points.length; i++) {
        const [fromX, fromY] = points[i - 1]!
        const [x, y] = points[i]!
        distances.push(distances[i - 1]! + Math.hypot(x - fromX, y - fromY))
    }
    return distances
}

export const resample = (points: Point[], count: number) => {
    const distances = measure(points)
    let index = 0
    return Array.from({ length: count }, (_, i) => {
        const distance = (distances.at(-1)! * i) / (count - 1)
        while (index < points.length - 2 && distances[index + 1]! < distance) index++
        const gap = distances[index + 1]! - distances[index]!
        return mixPoints(points[index]!, points[index + 1]!, gap && (distance - distances[index]!) / gap)
    })
}
