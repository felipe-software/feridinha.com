import type { MediaKind } from "@/history/mediaKind"
import type { Rect } from "@/photo/rect"

export const HEADER_HEIGHT = 56
export const ACTIONS_HEIGHT = 58
export const STRIP_HEIGHT = 46
export const CONTROLS_HEIGHT = 40
export const CHROME_GAP = 12

export type Screen = { width: number; height: number; top: number; bottom: number }
export type Turned = { name: string; quarters: number }

const fitInside = (ratio: number, width: number, height: number) =>
    width / ratio <= height ? { width, height: width / ratio } : { width: height * ratio, height }

export const getTurnedRatio = (ratio: number, quarters: number) => (quarters % 2 ? 1 / ratio : ratio)

export const getFullFrame = (ratio: number, { width, height }: Screen): Rect => {
    const size = fitInside(ratio, width, height)
    return { ...size, x: (width - size.width) / 2, y: (height - size.height) / 2 }
}

export const getCenterSquare = ({ x, y, width, height }: Rect): Rect => {
    const side = Math.min(width, height)
    return { x: x + (width - side) / 2, y: y + (height - side) / 2, width: side, height: side }
}

const getFramedFrame = (ratio: number, screen: Screen, kind: MediaKind): Rect => {
    const controlsHeight = kind === "video" ? CONTROLS_HEIGHT : 0
    const chromeHeight = ACTIONS_HEIGHT + STRIP_HEIGHT + CHROME_GAP * 3 + controlsHeight
    const areaTop = screen.top + HEADER_HEIGHT + CHROME_GAP
    const areaBottom = screen.height - screen.bottom - chromeHeight
    const size = fitInside(ratio, screen.width, areaBottom - areaTop)
    const centeredTop = (screen.height - size.height) / 2
    const y = Math.max(areaTop, Math.min(centeredTop, areaBottom - size.height))
    return { ...size, x: (screen.width - size.width) / 2, y }
}

export const getPhotoFrame = (ratio: number, screen: Screen, kind: MediaKind, isFramed: boolean): Rect =>
    isFramed && kind !== "file" ? getFramedFrame(ratio, screen, kind) : getFullFrame(ratio, screen)
