import type { FlashListRef } from "@shopify/flash-list"
import { useCallback, useEffect, useRef, type ComponentRef } from "react"
import type { View } from "react-native"
import type { GridItem } from "@/history/gridItems"
import { nextFrame } from "@/photo/nextFrame"
import type { FindCell, Rect } from "@/photo/rect"

type ViewElement = ComponentRef<typeof View>

const measure = (view?: ViewElement | null) =>
    new Promise<Rect | undefined>((resolve) => {
        if (!view) return resolve(undefined)
        view.measureInWindow((x, y, width, height) => resolve(width ? { x, y, width, height } : undefined))
    })

const isCenterInside = (cell: Rect, area: Rect) => {
    const center = cell.y + cell.height / 2
    return center > area.y && center < area.y + area.height
}

export const useGridCells = (items: GridItem[]) => {
    const list = useRef<FlashListRef<GridItem>>(null)
    const area = useRef<ViewElement>(null)
    const cells = useRef(new Map<string, ViewElement>())
    const latestItems = useRef(items)

    useEffect(() => {
        latestItems.current = items
    })

    const keepCell = useCallback((key: string, view: ViewElement | null) => {
        if (!view) return
        cells.current.set(key, view)
        return () => {
            if (cells.current.get(key) === view) cells.current.delete(key)
        }
    }, [])

    const findCell = useCallback<FindCell>(async (name) => {
        const [cell, shownArea] = await Promise.all([measure(cells.current.get(name)), measure(area.current)])
        if (cell && shownArea && isCenterInside(cell, shownArea)) return cell

        const index = latestItems.current.findIndex(({ key }) => key === name)
        if (index < 0 || !list.current) return
        await list.current.scrollToIndex({ index, animated: false, viewPosition: 0.5 })
        await nextFrame()
        await nextFrame()
        return measure(cells.current.get(name))
    }, [])

    return { list, area, keepCell, findCell }
}
