import { StyledTextView } from "app-controls"

export const TITLE_TRACKING = -0.045
export const TITLE_WEIGHT = 800
const LINE_HEIGHT = 0.98
const MAX_SIZE = 170
const BALANCE = 1.75
const LONELY_WORDS = new Set(["em", "o", "to", "the", "nos", "só"])

export type TitleLine = { text: string; size: number }

const widths = new Map<string, number>()

export const getTitleWidth = (text: string) => {
    const known = widths.get(text)
    if (known) return known
    const width = StyledTextView.measureEms(text, "inter", TITLE_WEIGHT) + TITLE_TRACKING * (text.length - 1)
    widths.set(text, width)
    return width
}

const getLineBreaks = (words: string[]): string[][] =>
    words.flatMap((_, i) => {
        const line = words.slice(0, i + 1).join(" ")
        const rest = words.slice(i + 1)
        return rest.length ? getLineBreaks(rest).map((lines) => [line, ...lines]) : [[line]]
    })

const hasLonelyWord = (lines: string[]) =>
    lines.length > 1 && lines.some((line) => LONELY_WORDS.has(line.toLowerCase()))

export const fitLines = (lines: string[], width: number, height: number) => {
    const fullSizes = lines.map((line) => Math.min(MAX_SIZE, width / getTitleWidth(line)))
    const fullHeight = fullSizes.reduce((sum, size) => sum + size * LINE_HEIGHT, 0)
    const shrink = Math.min(1, height / fullHeight)
    const fitted = lines.map((text, i): TitleLine => ({ text, size: fullSizes[i]! * shrink }))
    const inkArea = fitted.reduce((sum, { text, size }) => sum + getTitleWidth(text) * size ** 2, 0)
    const balance = Math.min(1, (BALANCE * Math.min(...fullSizes)) / Math.max(...fullSizes))
    return { lines: fitted, score: inkArea * balance }
}

export const fitTitle = (title: string, width: number, height: number) =>
    getLineBreaks(title.split(" "))
        .filter((lines) => !hasLonelyWord(lines))
        .map((lines) => fitLines(lines, width, height))
        .reduce((best, option) => (option.score > best.score ? option : best)).lines
