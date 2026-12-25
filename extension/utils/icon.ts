export type IconState = "idle" | "loading" | "done" | "error"

type Point = [number, number]
type Color = [number, number, number]
type Easing = (progress: number) => number
type PieceName = "bar" | "stem" | "hook"

type Shape = {
    heading: number[]
    length: number
    x: number
    y: number
    opacity: number
    outline: Point[]
}

type Pose = (time: number) => Shape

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
const TURN = Math.PI * 2
const SPINE_STEPS = 48
const EDGE_POINTS = 64
const CAP_POINTS = 10
const LOGO_SCALE = 0.016
const LOGO_CENTER: Point = [594.5, 674.5]
const SETTLE_TIME = 1.6
const PIECES: PieceName[] = ["bar", "stem", "hook"]

const LOGO_COLORS: Record<PieceName, Color> = {
    bar: [177, 58, 236],
    stem: [207, 134, 234],
    hook: [145, 48, 196],
}
const DONE_COLOR: Color = [162, 51, 219]
const ERROR_COLOR: Color = [229, 72, 77]
const WHITE: Color = [255, 255, 255]
const STAR_COLORS = ["#c76be4", "#b13aec", "#ff94bf", "#7d15ae"]

const STAR =
    "M0-1C.16-1 .2-.55 .32-.32C.55-.2 1-.16 1 0C1 .16 .55 .2 .32 .32C.2 .55 .16 1 0 1C-.16 1-.2 .55-.32 .32C-.55 .2-1 .16-1 0C-1-.16-.55-.2-.32-.32C-.2-.55-.16-1 0-1Z"
const DOT = "M-1 0A1 1 0 0 1 1 0A1 1 0 0 1-1 0Z"

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
const clamp = (value: number) => Math.min(1, Math.max(0, value))
const smooth: Easing = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2)
const slowDown: Easing = (p) => 1 - (1 - p) ** 3
const overshoot: Easing = (p) => 1 + 2.3 * (p - 1) ** 3 + 1.3 * (p - 1) ** 2
const middleHeading = ({ heading }: Shape) =>
    (heading[SPINE_STEPS / 2 - 1]! + heading[SPINE_STEPS / 2]!) / 2

const createPath = (d = "") => {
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
        const angle = mix(
            heading[previous]!,
            heading[previous + 1]!,
            clamp(position - 0.5 - previous),
        )
        const [px, py] = points[index]!
        return {
            x: x + px - middleX + Math.cos(heading[index]!) * rest,
            y: y + py - middleY + Math.sin(heading[index]!) * rest,
            angle,
        }
    }
}

const toPath = (shape: Shape) => {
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

const line = (angle: number, length: number, x: number, y: number, width: number) =>
    stroke(() => angle, length, x, y, width)

const dot = (x: number, y: number, width: number) => line(0, 0.02, x, y, width)

const ring = (middle: number, radius: number, width: number) =>
    stroke(
        (position) => middle + Math.PI / 2 + TURN * (position - 0.5),
        radius * TURN,
        radius * Math.cos(middle),
        radius * Math.sin(middle),
        width,
    )

const check = () =>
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
    shape.outline = [...samplePath(left, EDGE_POINTS), ...samplePath(right, EDGE_POINTS)].map(
        ([px, py]): Point => {
            const distance = (point: { x: number; y: number }) =>
                (px - point.x) ** 2 + (py - point.y) ** 2
            const nearest = spinePoints.reduce((best, point) =>
                distance(point) < distance(best) ? point : best,
            )
            const dx = px - nearest.x
            const dy = py - nearest.y
            const cos = Math.cos(nearest.angle)
            const sin = Math.sin(nearest.angle)
            return [nearest.along + dx * cos + dy * sin, dx * sin - dy * cos]
        },
    )
    return shape
}

let logoShapes: Record<PieceName, Shape> | undefined

const getLogoShapes = () =>
    (logoShapes ??= {
        bar: createLogoShape(
            "M70 199.5H1119",
            "M70 59H1057A62 62 0 0 1 1119 121V199",
            "M1119 199V340H351A281 281 0 0 1 70 59",
        ),
        stem: createLogoShape(
            "M385.5 850V330",
            "M385 850H245V319",
            "M245 319A281 281 0 0 0 351 340H526V850H385",
        ),
        hook: createLogoShape(
            "M987 683.5H540A154.5 154.5 0 0 0 385.5 838V1290",
            "M987 824H582A56 56 0 0 0 526 880V1290",
            "M526 1290A281 281 0 0 1 245 1009V824A281 281 0 0 1 526 543H706A281 281 0 0 1 987 824",
        ),
    })

const hop =
    (x: number, offset: number): Pose =>
    (time) => {
        const progress = (((time * 1.55 + offset) % 1) + 1) % 1
        const height = 4 * progress * (1 - progress)
        const squash = clamp(1 - height * 7)
        if (squash) return line(0, squash * 2.2, x, 6.2 + squash * 0.6, 5.4 - squash * 1.3)
        const stretch = Math.abs(1 - 2 * progress) * 1.6
        return line(Math.PI / 2, Math.max(0.02, stretch), x, 6.2 - height * 12, 5.4 - stretch * 0.3)
    }

const pulse =
    (x: number, offset: number): Pose =>
    (time) => ({ ...dot(x, 0, 5.4), opacity: 0.65 + 0.35 * Math.cos(time * 3 - offset) })

const LOADING: Record<PieceName, [x: number, offset: number]> = {
    bar: [-7, 0],
    stem: [0, -0.18],
    hook: [7, -0.36],
}

export const createIcon = (svg: Element) => {
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)")
    const logo = getLogoShapes()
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
            color: LOGO_COLORS[name],
            fromColor: LOGO_COLORS[name],
            shownColor: LOGO_COLORS[name],
            time: 1,
            duration: 1,
            ease: smooth,
            turn: 0,
        }
    }

    let state: IconState = "idle"
    let stateTime = 0
    let timers: { left: number; run: () => void }[] = []
    let particles: Particle[] = []
    let scale = 1
    let scaleSpeed = 0
    let shakeTime = Infinity
    let frame = 0
    let lastFrame = 0

    const morph = (
        name: PieceName,
        pose: Pose,
        { duration, delay = 0, ease = smooth, color }: Morph,
    ) => {
        const piece = pieces[name]
        const turns = (middleHeading(piece.shown) - middleHeading(pose(0))) / TURN
        const still = reduceMotion.matches
        Object.assign(piece, {
            pose,
            from: piece.shown,
            fromColor: piece.shownColor,
            color: color ?? piece.color,
            time: still ? 0 : -delay,
            duration: still ? 0.01 : duration,
            ease,
            turn: Math.round(turns) * TURN,
        })
    }

    const after = (seconds: number, run: () => void) => timers.push({ left: seconds, run })

    const pop = (speed: number) => {
        if (!reduceMotion.matches) scaleSpeed += speed
    }

    const addParticle = (node: SVGElement, life: number, draw: Particle["draw"]) => {
        effects.append(node)
        particles.push({ node, time: 0, life, draw })
    }

    const addWave = (color: string) => {
        if (reduceMotion.matches) return
        const wave = document.createElementNS(SVG_NAMESPACE, "circle")
        wave.style.fill = "none"
        wave.style.stroke = color
        addParticle(wave, 0.5, (progress) => {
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
                node.setAttribute(
                    "transform",
                    `translate(${x} ${y}) rotate(${rotation}) scale(${shownSize})`,
                )
            })
        }
    }

    const showLogo = () => {
        PIECES.forEach((name, index) =>
            morph(name, () => logo[name], {
                duration: 0.55,
                delay: index * 0.05,
                ease: overshoot,
                color: LOGO_COLORS[name],
            }),
        )
        after(0.38, () => pop(1.6))
    }

    const showLoading = () => {
        pop(-3.2)
        PIECES.forEach((name, index) => {
            const [x, offset] = LOADING[name]
            const pose = reduceMotion.matches ? pulse(x, index) : hop(x, offset)
            morph(name, pose, {
                duration: 0.45,
                delay: 0.07 + index * 0.04,
                color: LOGO_COLORS[name],
            })
        })
    }

    const openDisc = (isError: boolean) => {
        const start = middleHeading(pieces.bar.shown) - Math.PI / 2
        const spin: Pose = (time) => ring(start + 2.6 * slowDown(clamp(time / 0.6)), 9.2, 2.6)
        pop(5)
        morph("bar", spin, { duration: 0.2 })
        after(0.2, () => {
            morph("bar", () => ring(start + 2.6, 5.3, 10.6), { duration: 0.24, ease: overshoot })
            pop(isError ? 1.5 : 5)
        })

        if (isError) {
            after(0.3, () => {
                shakeTime = reduceMotion.matches ? Infinity : 0
                addWave("#e5484d")
            })
            morph("hook", () => line(Math.PI / 2, 5, 0, -2.2, 2.9), {
                duration: 0.36,
                delay: 0.12,
                ease: overshoot,
                color: WHITE,
            })
            morph("stem", () => dot(0, 4.7, 3.1), {
                duration: 0.34,
                delay: 0.16,
                ease: overshoot,
                color: WHITE,
            })
            return
        }

        after(0.3, () => {
            addWave("#b13aec")
            addStars(18, 46)
        })
        morph("hook", check, { duration: 0.42, delay: 0.12, ease: overshoot, color: WHITE })
        morph("stem", () => ({ ...dot(0, 0, 5), opacity: 0 }), { duration: 0.3, color: DONE_COLOR })
    }

    const showResult = (isError: boolean) => {
        const color = isError ? ERROR_COLOR : DONE_COLOR
        morph("bar", () => dot(0, 0, 7.5), { duration: 0.2, color })
        morph("stem", () => dot(0, 0, 6), { duration: 0.2 })
        morph("hook", () => dot(0, 0, 6), { duration: 0.2 })
        after(0.2, () => openDisc(isError))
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
            outline: goal.outline.map(
                ([along, across], i): Point => [
                    mix(from.outline[i]![0], along, amount),
                    mix(from.outline[i]![1], across, amount),
                ],
            ),
        }
        const tint = clamp(progress * (state === "idle" ? 5 : 1.6))
        piece.shownColor = piece.color.map((channel, i) =>
            mix(piece.fromColor[i]!, channel, tint),
        ) as Color
        piece.node.setAttribute("d", toPath(piece.shown))
        piece.node.style.fill = `rgb(${piece.shownColor.map(Math.round).join(",")})`
        piece.node.style.opacity = String(piece.shown.opacity)
    }

    const draw = (elapsed: number) => {
        stateTime += elapsed
        shakeTime += elapsed

        for (const timer of timers) timer.left -= elapsed
        const due = timers.filter(({ left }) => left <= 0)
        timers = timers.filter(({ left }) => left > 0)
        for (const { run } of due) run()

        const springSteps = Math.ceil(elapsed / 0.004)
        for (let i = 0; i < springSteps; i++) {
            const step = elapsed / springSteps
            scaleSpeed += ((-220 * (scale - 1) - 11 * scaleSpeed) / 0.55) * step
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
        const isShaking = shakeTime < 1
        const shake = isShaking ? 1.9 * Math.sin(shakeTime * 42) * Math.exp(-shakeTime * 6) : 0
        root.setAttribute("transform", `translate(${12 + shake} 12) scale(${scale})`)
    }

    const tick = (now: number) => {
        draw(Math.min(0.034, Math.max(0, (now - lastFrame) / 1000)))
        lastFrame = now
        const isMoving = state === "loading" || stateTime < SETTLE_TIME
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
