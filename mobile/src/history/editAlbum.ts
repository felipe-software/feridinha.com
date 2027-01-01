import { sendJson } from "@/api/sendJson"
import { changeUploads, saveAlbum } from "@/history/store"
import type { Upload } from "@/history/types"

export const MAX_ALBUM_NAME = 120
export const MAX_DESCRIPTION = 500

export const createAlbum = async (files: string[]) => {
    const { id } = await sendJson<{ id: string }>("POST", "album/create", { files })
    saveAlbum(id, "")
    changeUploads(files, { albumId: id })
    return id
}

export const renameAlbum = async (id: string, title: string) => {
    await sendJson("PATCH", `album/${id}`, { title })
    saveAlbum(id, title)
}

export const describeUpload = async ({ name, albumId }: Upload, description: string) => {
    await sendJson("PATCH", `album/${albumId}`, { uploads: [{ name, description: description || null }] })
    changeUploads([name], { description })
}
