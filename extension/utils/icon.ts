import { LOADERS, STILL_LOADER, type Loader, type Pose } from "@/utils/loaders"
import type { Platform } from "@/utils/platforms"
import {
    arc,
    check,
    clamp,
    createPath,
    createWeightedLogo,
    dot,
    line,
    middleHeading,
    mix,
    overshoot,
    slowDown,
    smooth,
    toPath,
    TURN,
    type Easing,
    type PieceName,
    type Point,
    type Shape,
} from "@/utils/shapes"

export type IconState = "idle" | "loading" | "done" | "error"

// The last value is how much of the site's own icon color shows, from 0 to 1.
type Color = [red: number, green: number, blue: number, nativeShare: number]

type Piece = {
    node: SVGPathElement
    pose: Pose
    from: Shape
    shown: Shape
    color: Color
    fromColor: Color
    shownColor: Color
    time: number
    duration: number
    ease: Easing
    turn: number
}

type Morph = { duration: number; delay?: number; ease?: Easing; color?: Color }

type Particle = {
    node: SVGElement
    time: number
    life: number
    draw: (progress: number, elapsed: number) => void
}

const SVG_NAMESPACE = "http://www.w3.org/2000/svg"
const SETTLE_TIME = 1.6
const LOADING_SCALE = 1.3
const PIECES: PieceName[] = ["bar", "stem", "hook"]

const STAR =
    "M0-1C.16-1 .2-.55 .32-.32C.55-.2 1-.16 1 0C1 .16 .55 .2 .32 .32C.2 .55 .16 1 0 1C-.16 1-.2 .55-.32 .32C-.55 .2-1 .16-1 0C-1-.16-.55-.2-.32-.32C-.2-.55-.16-1 0-1Z"
const DOT = "M-1 0A1 1 0 0 1 1 0A1 1 0 0 1-1 0Z"

const nativeColor = ([red, green, blue]: Color): Color => [red, green, blue, 1]

const LOGO_COLORS: Record<PieceName, Color> = {
    bar: [177, 58, 236, 0],
    stem: [207, 134, 234, 0],
    hook: [145, 48, 196, 0],
}
const DONE_COLOR: Color = [162, 51, 219, 0]
const ERROR_COLOR: Color = [229, 72, 77, 0]
const WHITE: Color = [255, 255, 255, 0]
const STAR_COLORS = ["#c76be4", "#b13aec", "#ff94bf", "#7d15ae"]

const toCss = ([red, green, blue, nativeShare]: Color) => {
    const color = `rgb(${Math.round(red)},${Math.round(green)},${Math.round(blue)})`
    if (!nativeShare) return color
    return `color-mix(in srgb, currentColor ${nativeShare * 100}%, ${color})`
}

const getLogo = (() => {
    const logos = new Map<number, Record<PieceName, Shape>>()
    return (weight: number) => {
        const logo = logos.get(weight) ?? createWeightedLogo(weight)
        logos.set(weight, logo)
        return logo
    }
})()

const pickLoader = (() => {
    let last: Loader | undefined
    return () => {
        const options = LOADERS.filter((loader) => loader !== last)
        last = options[Math.floor(Math.random() * options.length)]!
        return last
    }
})()

export const createIcon = (svg: Element, platform: Platform) => {
    const { mass, weight } = platform
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)")
    const logo = getLogo(weight)
    const root = document.createElementNS(SVG_NAMESPACE, "g")
    const effects = document.createElementNS(SVG_NAMESPACE, "g")
    root.append(effects)
    svg.replaceChildren(root)

    const pieces = {} as Record<PieceName, Piece>
    for (const name of PIECES) {
        const node = createPath()
        root.append(node)
        pieces[name] = {
            node,
            pose: () => logo[name],
            from: logo[name],
            shown: logo[name],
            color: nativeColor(LOGO_COLORS[name]),
            fromColor: nativeColor(LOGO_COLORS[name]),
            shownColor: nativeColor(LOGO_COLORS[name]),
            time: 1,
            duration: 1,
            ease: smooth,
            turn: 0,
        }
    }

    let state: IconState = "idle"
    let loader = STILL_LOADER
    let stateTime = 0
    let timers: { left: number; run: () => void }[] = []
    let particles: Particle[] = []
    let scale = 1
    let scaleSpeed = 0
    let shakeTime = Infinity
    let frame = 0
    let lastFrame = 0

    const morph = (name: PieceName, pose: Pose, { duration, delay = 0, ease = smooth, color }: Morph) => {
        const piece = pieces[name]
        const turns = (middleHeading(piece.shown) - middleHeading(pose(0))) / TURN
        const still = reduceMotion.matches
        Object.assign(piece, {
            pose,
            from: piece.shown,
            fromColor: piece.shownColor,
            color: color ?? piece.color,
            time: still ? 0 : -delay * mass,
            duration: still ? 0.01 : duration * mass,
            ease,
            turn: Math.round(turns) * TURN,
        })
    }

    const after = (seconds: number, run: () => void) => timers.push({ left: seconds * mass, run })

    const pop = (speed: number) => {
        if (!reduceMotion.matches) scaleSpeed += speed
    }

    const addParticle = (node: SVGElement, life: number, draw: Particle["draw"]) => {
        effects.append(node)
        particles.push({ node, time: 0, life, draw })
    }

    const addWave = (color: Color) => {
        if (reduceMotion.matches) return
        const wave = document.createElementNS(SVG_NAMESPACE, "circle")
        wave.style.fill = "none"
        wave.style.stroke = toCss(color)
        addParticle(wave, 0.5 * mass, (progress) => {
            wave.setAttribute("r", String(mix(10, 19, slowDown(progress))))
            wave.style.strokeWidth = String(2.4 * (1 - progress))
            wave.style.opacity = String(1 - progress)
        })
    }

    const addStars = (count: number, force: number) => {
        if (reduceMotion.matches) return
        const start = Math.random() * TURN
        for (let i = 0; i < count; i++) {
            const isDot = i % 2 === 1
            const angle = start + (TURN * i) / count + (Math.random() - 0.5) * 0.35
            const speed = force * (isDot ? 0.75 : 1) * (0.85 + Math.random() * 0.4)
            const size = isDot ? 0.75 : 1.9 + Math.random() * 0.8
            const spin = (Math.random() - 0.5) * 400
            let x = Math.cos(angle) * 9
            let y = Math.sin(angle) * 9
            let speedX = Math.cos(angle) * speed
            let speedY = Math.sin(angle) * speed
            let rotation = Math.random() * 90
            const node = createPath(isDot ? DOT : STAR)
            node.style.fill = STAR_COLORS[i % STAR_COLORS.length]!
            addParticle(node, 0.5 + Math.random() * 0.25, (progress, elapsed) => {
                const drag = Math.exp(-4 * elapsed)
                speedX *= drag
                speedY = speedY * drag + 14 * elapsed
                x += speedX * elapsed
                y += speedY * elapsed
                rotation += spin * elapsed
                const shownSize = size * Math.min(1, progress * 8) * (1 - progress ** 3)
                node.setAttribute("transform", `translate(${x} ${y}) rotate(${rotation}) scale(${shownSize})`)
            })
        }
    }

    const showLogo = () => {
        PIECES.forEach((name, index) =>
            morph(name, () => logo[name], {
                duration: 0.55,
                delay: index * 0.05,
                ease: overshoot,
                color: nativeColor(LOGO_COLORS[name]),
            }),
        )
        after(0.38, () => pop(1.6))
    }

    const showLoading = () => {
        loader = reduceMotion.matches ? STILL_LOADER : pickLoader()
        const poses = loader.poses(weight)
        pop(-3.2)
        PIECES.forEach((name, index) =>
            morph(name, poses[name], {
                duration: 0.5,
                delay: 0.07 + index * 0.04,
                color: LOGO_COLORS[name],
            }),
        )
    }

    const showMark = (isError: boolean, delay: number) => {
        if (isError) {
            const color = WHITE
            const exclamation = () => line(Math.PI / 2, 5, 0, -2.2, 2.9)
            morph("hook", exclamation, { duration: 0.36, delay, ease: overshoot, color })
            morph("stem", () => dot(0, 4.7, 3.1), { duration: 0.34, delay, ease: overshoot, color })
            return
        }
        const color = WHITE
        morph("hook", check, { duration: 0.42, delay, ease: overshoot, color })
        morph("stem", () => ({ ...dot(0, 0, 5), opacity: 0 }), {
            duration: 0.3,
            color: DONE_COLOR,
        })
    }

    const openDisc = (isError: boolean, closing: number) => {
        const color = isError ? ERROR_COLOR : DONE_COLOR
        const start = middleHeading(pieces.bar.shown) - Math.PI / 2
        const spin: Pose = (time) => arc(start + 2.6 * slowDown(clamp(time / 0.6)), TURN, 9.2, 2.6)

        morph("bar", spin, { duration: closing, color })
        showMark(isError, closing - 0.08)
        after(closing, () => {
            morph("bar", () => arc(start + 2.6, TURN, 5.3, 10.6), { duration: 0.24, ease: overshoot })
            pop(isError ? 1.5 : 5)
        })
        after(closing + 0.1, () => {
            addWave(color)
            if (!isError) addStars(18, 46 * mass)
            else if (!reduceMotion.matches) shakeTime = 0
        })
    }

    const showResult = (isError: boolean) => {
        if (!loader.collapses) return openDisc(isError, 0.3)
        const color = isError ? ERROR_COLOR : DONE_COLOR
        morph("bar", () => dot(0, 0, 7.5), { duration: 0.2, color })
        morph("stem", () => dot(0, 0, 6), { duration: 0.2 })
        morph("hook", () => dot(0, 0, 6), { duration: 0.2 })
        after(0.2, () => {
            pop(5)
            openDisc(isError, 0.2)
        })
    }

    const drawPiece = (piece: Piece, elapsed: number) => {
        piece.time += elapsed
        const { from, turn } = piece
        const goal = piece.pose(Math.max(0, piece.time))
        const progress = clamp(piece.time / piece.duration)
        const amount = piece.ease(progress)
        piece.shown = {
            heading: goal.heading.map((angle, i) => mix(from.heading[i]!, angle + turn, amount)),
            length: Math.max(0.02, mix(from.length, goal.length, amount)),
            x: mix(from.x, goal.x, amount),
            y: mix(from.y, goal.y, amount),
            opacity: mix(from.opacity, goal.opacity, clamp(amount)),
            outline: goal.outline.map(([along, across], i): Point => [
                mix(from.outline[i]![0], along, amount),
                mix(from.outline[i]![1], across, amount),
            ]),
        }
        const tint = clamp(progress * (state === "idle" ? 5 : 1.6))
        piece.shownColor = piece.color.map((channel, i) => mix(piece.fromColor[i]!, channel, tint)) as Color
        piece.node.setAttribute("d", toPath(piece.shown))
        piece.node.style.fill = toCss(piece.shownColor)
        piece.node.style.opacity = String(piece.shown.opacity)
    }

    // Some sites use a see-through icon color, which would show where separate pieces overlap.
    const joinPieces = () => {
        const [first, ...others] = PIECES.map((name) => pieces[name].node)
        first!.setAttribute("d", PIECES.map((name) => toPath(pieces[name].shown)).join(""))
        for (const node of others) node.setAttribute("d", "")
    }

    const draw = (elapsed: number) => {
        stateTime += elapsed
        shakeTime += elapsed

        for (const timer of timers) timer.left -= elapsed
        const due = timers.filter(({ left }) => left <= 0)
        timers = timers.filter(({ left }) => left > 0)
        for (const { run } of due) run()

        const targetScale = state === "loading" && !reduceMotion.matches ? LOADING_SCALE : 1
        const springSteps = Math.ceil(elapsed / 0.004)
        for (let i = 0; i < springSteps; i++) {
            const step = elapsed / springSteps
            scaleSpeed += ((-220 * (scale - targetScale) - 11 * scaleSpeed) / (0.55 * mass)) * step
            scale += scaleSpeed * step
        }

        particles = particles.filter((particle) => {
            particle.time += elapsed
            const isAlive = particle.time < particle.life
            if (isAlive) particle.draw(particle.time / particle.life, elapsed)
            else particle.node.remove()
            return isAlive
        })

        for (const name of PIECES) drawPiece(pieces[name], elapsed)
        const isResting = state === "idle" && PIECES.every((name) => pieces[name].time >= pieces[name].duration)
        if (isResting) joinPieces()
        const isShaking = shakeTime < 1
        const shake = isShaking ? 1.9 * Math.sin(shakeTime * 42) * Math.exp(-shakeTime * 6) : 0
        root.setAttribute("transform", `translate(${12 + shake} 12) scale(${scale})`)
    }

    const tick = (now: number) => {
        draw(Math.min(0.034, Math.max(0, (now - lastFrame) / 1000)))
        lastFrame = now
        const isMoving = state === "loading" || stateTime < SETTLE_TIME * mass
        frame = isMoving && svg.isConnected ? requestAnimationFrame(tick) : 0
    }

    draw(0)

    return (next: IconState) => {
        if (next === state) return
        state = next
        stateTime = 0
        timers = []
        if (next === "idle") showLogo()
        else if (next === "loading") showLoading()
        else showResult(next === "error")

        if (frame) return
        lastFrame = performance.now()
        frame = requestAnimationFrame(tick)
    }
}
