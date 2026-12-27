import type { Album, History } from "@/history/types"

export const getAlbums = ({ albums, uploads }: History): Album[] => {
    const filledAlbums = new Map(albums.map((album): [string, Album] => [album.id, { ...album, uploads: [] }]))
    uploads.forEach((upload) => {
        if (upload.albumId) filledAlbums.get(upload.albumId)?.uploads.push(upload)
    })
    return [...filledAlbums.values()]
        .filter((album) => album.uploads.length)
        .sort((a, b) => Date.parse(b.uploads[0]!.createdAt) - Date.parse(a.uploads[0]!.createdAt))
}
