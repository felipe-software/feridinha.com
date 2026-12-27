import { getDayKey, getDayLabel } from "@/history/dayLabel"
import type { Album, History, Upload } from "@/history/types"

export const COLUMNS = 3

export type GridItem =
    | { type: "day"; key: string; label: string }
    | { type: "sending"; key: string; id: string; column: number }
    | { type: "upload"; key: string; upload: Upload; column: number }

const toUploadItem = (upload: Upload, position: number): GridItem => ({
    type: "upload",
    key: upload.name,
    upload,
    column: position % COLUMNS,
})

export const getAlbumItems = (uploads: Upload[]) => uploads.map(toUploadItem)

export const getDayItems = (uploads: Upload[], sendingIds: string[]) => {
    const items: GridItem[] = []
    let currentDay: number | undefined
    let position = 0

    const startDay = (day: number) => {
        if (day === currentDay) return
        currentDay = day
        position = 0
        items.push({ type: "day", key: `day-${day}`, label: getDayLabel(day) })
    }

    if (sendingIds.length) startDay(getDayKey(new Date().toISOString()))
    sendingIds.forEach((id) => items.push({ type: "sending", key: id, id, column: position++ % COLUMNS }))
    uploads.forEach((upload) => {
        startDay(getDayKey(upload.createdAt))
        items.push(toUploadItem(upload, position++))
    })
    return items
}

export const getAlbums = ({ albums, uploads }: History): Album[] => {
    const filledAlbums = new Map(albums.map((album): [string, Album] => [album.id, { ...album, uploads: [] }]))
    uploads.forEach((upload) => {
        if (upload.albumId) filledAlbums.get(upload.albumId)?.uploads.push(upload)
    })
    return [...filledAlbums.values()]
        .filter((album) => album.uploads.length)
        .sort((a, b) => Date.parse(b.uploads[0]!.createdAt) - Date.parse(a.uploads[0]!.createdAt))
}
