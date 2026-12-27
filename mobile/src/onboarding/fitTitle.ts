export const TITLE_TRACKING = -0.045
const LINE_HEIGHT = 0.98
const MAX_SIZE = 170
const BALANCE = 1.75
const LONELY_WORDS = new Set(["em", "o", "to", "the", "nos", "só"])

export type PhraseWidths = Record<string, number>
export type TitleLine = { text: string; size: number }

export const getPhrases = (title: string) => {
    const words = title.split(" ")
    return words.flatMap((_, start) => words.slice(start).map((_, i) => words.slice(start, start + i + 1).join(" ")))
}

const getLineBreaks = (words: string[]): string[][] =>
    words.flatMap((_, i) => {
        const line = words.slice(0, i + 1).join(" ")
        const rest = words.slice(i + 1)
        return rest.length ? getLineBreaks(rest).map((lines) => [line, ...lines]) : [[line]]
    })

const hasLonelyWord = (lines: string[]) =>
    lines.length > 1 && lines.some((line) => LONELY_WORDS.has(line.toLowerCase()))

const fitLines = (lines: string[], widths: PhraseWidths, width: number, height: number) => {
    const fullSizes = lines.map((line) => Math.min(MAX_SIZE, width / widths[line]!))
    const fullHeight = fullSizes.reduce((sum, size) => sum + size * LINE_HEIGHT, 0)
    const shrink = Math.min(1, height / fullHeight)
    const fitted = lines.map((text, i): TitleLine => ({ text, size: fullSizes[i]! * shrink }))
    const inkArea = fitted.reduce((sum, { text, size }) => sum + widths[text]! * size ** 2, 0)
    const balance = Math.min(1, (BALANCE * Math.min(...fullSizes)) / Math.max(...fullSizes))
    return { lines: fitted, score: inkArea * balance }
}

export const fitTitle = (title: string, widths: PhraseWidths, width: number, height: number) =>
    getLineBreaks(title.split(" "))
        .filter((lines) => !hasLonelyWord(lines))
        .map((lines) => fitLines(lines, widths, width, height))
        .reduce((best, option) => (option.score > best.score ? option : best)).lines
