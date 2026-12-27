export const NOTE_WIDTH = 1056
export const NOTE_HEIGHT = 618

const LEFT = NOTE_WIDTH / 32
const PAPER_WIDTH = NOTE_WIDTH - 2 * LEFT
const PAPER_HEIGHT = (PAPER_WIDTH * 150) / 320
const TOP = (NOTE_HEIGHT - PAPER_HEIGHT) / 2
const SLICE = 2
const STRIP_START = 141 / 320
const STRIP_END = 156 / 320

export interface NoteMotion {
    time: number
    gust: number
    push: number
    pointerX: number
}

export const createNoteTexture = async (label: string, fontFamily: string) => {
    const image = new Image()
    image.src = "/gg/note.webp"
    const font = `700 39px ${fontFamily}`
    await Promise.all([image.decode(), document.fonts.load(font, label)])

    const texture = document.createElement("canvas")
    texture.width = image.width
    texture.height = image.height
    const context = texture.getContext("2d")!
    context.drawImage(image, 0, 0)
    context.font = font
    context.textAlign = "right"
    context.lineJoin = "round"
    context.lineWidth = 20
    context.strokeStyle = "#120b05"
    context.fillStyle = "#f2b632"
    context.strokeText(label, 1121, 109)
    context.fillText(label, 1121, 109)
    return texture
}

export const drawNote = (
    context: CanvasRenderingContext2D,
    texture: HTMLCanvasElement,
    { time, gust, push, pointerX }: NoteMotion,
) => {
    const amplitude = 18 + gust * 12
    const wave = (u: number) =>
        amplitude *
        (Math.sin(u * 7.2 - time * 2.1) * (0.35 + u * 0.75) +
            Math.sin(u * 13 - time * 3.1) * 0.22 * u -
            push * 1.2 * Math.exp(-((u - pointerX) ** 2) / 0.016))

    context.clearRect(0, 0, NOTE_WIDTH, NOTE_HEIGHT)
    for (let x = 0; x < PAPER_WIDTH; x += SLICE) {
        const u = x / PAPER_WIDTH
        const y = TOP + wave(u)
        const slope = ((wave(u + 0.006) - wave(u - 0.006)) / 0.012 / PAPER_WIDTH) * 3.1
        const sourceX = u * texture.width
        const sourceWidth = Math.min((SLICE / PAPER_WIDTH) * texture.width + 1, texture.width - sourceX)
        context.drawImage(texture, sourceX, 0, sourceWidth, texture.height, LEFT + x, y, SLICE + 0.6, PAPER_HEIGHT)

        const isStrip = u >= STRIP_START && u < STRIP_END
        if (isStrip) {
            const hue = (300 + slope * 290 + time * 18) % 360
            context.globalCompositeOperation = "color"
            context.fillStyle = `hsl(${hue} 90% 72% / 0.55)`
            context.fillRect(LEFT + x, y, SLICE, PAPER_HEIGHT)
        }

        const isShadow = slope > 0
        const shadow = Math.min(1, slope * 1.7) * (isStrip ? 0.4 : 1)
        const shadowColor = isStrip ? "150 120 190" : "120 66 30"
        const light = Math.min(0.17, -slope * 0.2)
        context.globalCompositeOperation = isShadow ? "multiply" : "source-over"
        context.fillStyle = isShadow ? `rgb(${shadowColor} / ${shadow})` : `rgb(255 206 110 / ${light})`
        context.fillRect(LEFT + x, y, SLICE, PAPER_HEIGHT)
        context.globalCompositeOperation = "source-over"
    }
}
