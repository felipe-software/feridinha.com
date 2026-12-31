export const getCenter = (element: Element) => {
    const { left, width } = element.getBoundingClientRect()
    return left + width / 2
}

const getDistance = (element: Element, x: number) => {
    const { left, right } = element.getBoundingClientRect()
    return Math.max(left - x, x - right, 0)
}

export const findClosestTo = (x: number, items: Element[]) =>
    items.reduce<Element | undefined>((closest, item) => {
        const isCloser = !closest || getDistance(item, x) < getDistance(closest, x)
        return isCloser ? item : closest
    }, undefined)

export const findIndexSafely = (findIndex: () => number | undefined) => {
    try {
        const index = findIndex()
        return Number.isInteger(index) ? index : undefined
    } catch {
        return undefined
    }
}
