import type { ShapeFill } from "app-controls"

const PURPLE = 0xb13aecff
const POINTS = 80
const CYCLES = 2

export const WAVE_HEIGHT = 28

export const drawWave = (width: number): ShapeFill[] => {
    const bottom = WAVE_HEIGHT / 2 + 1
    const crest = Array.from({ length: POINTS + 1 }, (_, i) => {
        const progress = i / POINTS
        const y = -Math.sin(progress * CYCLES * Math.PI * 2) * (WAVE_HEIGHT / 2)
        return [(progress * 2 - 1) * width, y]
    }).flat()
    return [{ points: [...crest, width, bottom, -width, bottom], color: PURPLE }]
}
