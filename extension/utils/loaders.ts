import type { PieceName, Point } from "./logo"
import { arc, clamp, dot, line, mix, TURN, type Shape } from "./shapes"

export type Pose = (time: number) => Shape

export type Loader = {
    poses: (weight: number) => Record<PieceName, Pose>
    collapses?: boolean
}

const LEFT = Math.PI
const UP = -Math.PI / 2
const DOWN = Math.PI / 2
const TRACK_STEPS = 480

const degrees = (value: number) => (value * Math.PI) / 180
const wave = (time: number, speed: number) => (1 - Math.cos(time * speed)) / 2

const ringLoader: Loader = {
    poses: (weight) => ({
        bar: (time) => {
            const angle = UP + (4 * time * time) / (time + 0.35) + time * 1.5
            const sweep = mix(degrees(70), degrees(250), wave(time, 3.6))
            return arc(angle, sweep, 9.2, 2.8 * weight)
        },
        stem: () => ({ ...arc(LEFT, TURN, 9.2, 2.8 * weight), opacity: 0.25 }),
        hook: (time) => dot(0, 0, 4.2 + Math.sin(time * 7.2) * 0.9),
    }),
}

const chaseLoader: Loader = {
    poses: (weight) => {
        const turn = (time: number) => (5 * time * time) / (time + 0.4) + time
        const sweep = (time: number) => mix(degrees(38), degrees(88), wave(time, 5))
        const width = 3.2 * weight
        return {
            bar: (time) => arc(UP + turn(time), sweep(time), 9.2, width),
            stem: (time) => arc(degrees(150) + turn(time), sweep(time + 0.25), 9.2, width),
            hook: (time) => arc(degrees(30) + turn(time), -sweep(time + 0.5), 9.2, width),
        }
    },
}

const gyroscopeLoader: Loader = {
    poses: (weight) => {
        const width = 2.5 * weight
        return {
            bar: (time) => arc(UP + time * 4.4, degrees(230), 10, width),
            stem: (time) => arc(LEFT + time * 8, degrees(200), 2.9, width),
            hook: (time) => arc(degrees(225) - time * 6, -degrees(220), 6.4, width),
        }
    },
}

const createInfinityTrack = () => {
    const pointAt = (index: number): Point => {
        const angle = (TURN * index) / TRACK_STEPS
        const divisor = 1 + Math.sin(angle) ** 2
        const x = (11 * Math.cos(angle)) / divisor
        return [x, (14.5 * Math.sin(angle) * Math.cos(angle)) / divisor]
    }
    let length = 0
    let previousHeading = DOWN
    const steps = Array.from({ length: TRACK_STEPS }, (_, index) => {
        const [x, y] = pointAt(index)
        const [nextX, nextY] = pointAt(index + 1)
        const angle = Math.atan2(nextY - y, nextX - x)
        const heading = angle - TURN * Math.round((angle - previousHeading) / TURN)
        const step = { start: length, x, y, heading }
        previousHeading = heading
        length += Math.hypot(nextX - x, nextY - y)
        return step
    })
    return (distance: number) => {
        const position = ((distance % length) + length) % length
        return steps.findLast(({ start }) => start <= position)!
    }
}

const infinityLoader: Loader = {
    poses: (weight) => {
        const trackAt = createInfinityTrack()
        const run = (time: number) => time * 34 + 34 * Math.min(time, 0.4)
        const segment = (distance: number, length: number): Shape => {
            const { x, y } = trackAt(distance)
            const shape = line(0, length, x, y, 3.2 * weight)
            const heading = shape.heading.map(
                (_, index, { length: count }) => trackAt(distance + ((index + 0.5) / count - 0.5) * length).heading,
            )
            return { ...shape, heading }
        }
        return {
            bar: (time) => segment(run(time), 11),
            stem: (time) => segment(run(time) - 12.5, 8),
            hook: (time) => segment(run(time) - 24, 9),
        }
    },
}

const beatLoader: Loader = {
    poses: (weight) => {
        const height = (time: number, offset: number) => mix(2.5, 15, Math.abs(Math.sin(time * 5.2 + offset)) ** 1.4)
        const width = 4.4 * weight
        return {
            bar: (time) => line(UP, height(time, 0), -6.6, 0, width),
            stem: (time) => line(UP, height(time, -0.75), 0, 0, width),
            hook: (time) => line(DOWN, height(time, -1.5), 6.6, 0, width),
        }
    },
}

const hop =
    (x: number, offset: number, size: number): Pose =>
    (time) => {
        const progress = (((time * 1.55 + offset) % 1) + 1) % 1
        const height = 4 * progress * (1 - progress)
        const squash = clamp(1 - height * 7)
        if (squash) return line(0, squash * 2.2, x, 6.2 + squash * 0.6, size - squash * 1.3)
        const stretch = Math.abs(1 - 2 * progress) * 1.6
        return line(DOWN, Math.max(0.02, stretch), x, 6.2 - height * 12, size - stretch * 0.3)
    }

const ballsLoader: Loader = {
    collapses: true,
    poses: (weight) => {
        const size = mix(3, 5.4, weight)
        return { bar: hop(-7, 0, size), stem: hop(0, -0.18, size), hook: hop(7, -0.36, size) }
    },
}

const pulse =
    (x: number, offset: number): Pose =>
    (time) => ({ ...dot(x, 0, 5), opacity: 0.65 + 0.35 * Math.cos(time * 3 - offset) })

export const STILL_LOADER: Loader = {
    collapses: true,
    poses: () => ({ bar: pulse(-7, 0), stem: pulse(0, 1), hook: pulse(7, 2) }),
}

export const LOADERS = [ringLoader, chaseLoader, gyroscopeLoader, infinityLoader, beatLoader, ballsLoader]
