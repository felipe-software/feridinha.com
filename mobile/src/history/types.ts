export type Upload = {
    name: string
    mimeType: string
    size: number
    createdAt: string
    albumId: string | null
    deleteCode?: string
}

export type Album = { id: string; name: string; uploads: Upload[] }

export type History = {
    user: { id?: string; name: string; profileImage: string }
    uploads: Upload[]
    albums: { id: string; name: string }[]
}
