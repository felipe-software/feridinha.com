import type { ListItem } from "nitro-ui-renderer"
import { getDay, getToday } from "@/history/dayLabel"
import { filterUploads, type Filter } from "@/history/filters"
import type { Album, Upload } from "@/history/types"

const COLUMNS = 3
export const GRID_GAP = 2

export type GridCell = { type: "upload"; upload: Upload } | { type: "sending"; id: string }

export type GridRows = {
    shelf: Album[]
    filters: null
    noMatch: null
    day: { day: number; today: number }
    cells: { cells: GridCell[]; size: number }
}

export type GridItem = ListItem<GridRows>

type Section = { key: string; cells: GridCell[]; title?: GridRows["day"] }

export const getCellKey = (cell: GridCell) => (cell.type === "upload" ? cell.upload.name : cell.id)

export const getCellSize = (width: number) => (width - GRID_GAP * (COLUMNS - 1)) / COLUMNS

const toUploadCell = (upload: Upload): GridCell => ({ type: "upload", upload })
const toSendingCell = (id: string): GridCell => ({ type: "sending", id })

const getSections = (uploads: Upload[], sendingIds: string[]) => {
    const today = getToday()
    const sections: Section[] = []
    const addCell = (day: number, cell: GridCell) => {
        const key = `${day}`
        const current = sections.at(-1)
        if (current?.key === key) current.cells.push(cell)
        else sections.push({ key, title: { day, today }, cells: [cell] })
    }
    sendingIds.forEach((id) => addCell(today, toSendingCell(id)))
    uploads.forEach((upload) => addCell(getDay(upload.createdAt), toUploadCell(upload)))
    return sections
}

const toItems = (sections: Section[], size: number) => {
    const items: GridItem[] = []
    sections.forEach(({ key, title, cells }) => {
        if (title) items.push({ type: "day", key, data: title })
        for (let start = 0; start < cells.length; start += COLUMNS) {
            items.push({
                type: "cells",
                key: `${key}-${start}`,
                height: size + GRID_GAP,
                data: { cells: cells.slice(start, start + COLUMNS), size },
            })
        }
    })
    return items
}

export const getPlainItems = (uploads: Upload[], size: number) =>
    toItems([{ key: "plain", cells: uploads.map(toUploadCell) }], size)

export const FILTER_ROW = { type: "filters", key: "filters" } as const

type Home = {
    uploads: Upload[]
    sendingIds: string[]
    albums: Album[]
    filter: Filter
    size: number
    filterHeight: number
    noMatchHeight: number
}

const getFilteredItems = ({ uploads, filter, size, noMatchHeight }: Home): GridItem[] => {
    const matches = filterUploads(uploads, filter)
    if (matches.length) return getPlainItems(matches, size)
    return [{ type: "noMatch", key: "no-match", height: noMatchHeight, data: null }]
}

export const getHomeItems = (home: Home) => {
    const { uploads, sendingIds, albums, filter, size, filterHeight } = home
    const shelf: GridItem[] = albums.length ? [{ type: "shelf", key: "albums", data: albums }] : []
    const filters: GridItem = { ...FILTER_ROW, height: filterHeight, data: null }
    const files = filter === "all" ? toItems(getSections(uploads, sendingIds), size) : getFilteredItems(home)
    return [...shelf, filters, ...files]
}

const areSameCells = (before: GridRows["cells"], after: GridRows["cells"]) =>
    before.size === after.size &&
    before.cells.length === after.cells.length &&
    before.cells.every((cell, i) => getCellKey(cell) === getCellKey(after.cells[i]!))

export const GRID_COMPARISONS = {
    day: (before: ListItem<GridRows, "day">, after: ListItem<GridRows, "day">) =>
        before.data.day === after.data.day && before.data.today === after.data.today,
    cells: (before: ListItem<GridRows, "cells">, after: ListItem<GridRows, "cells">) =>
        areSameCells(before.data, after.data),
}
