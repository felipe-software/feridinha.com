export type Network = "INSTAGRAM" | "TIKTOK" | "TWITTER" | "REDDIT"

export type Upload = {
    name: string
    mimeType: string
    size: number
    createdAt: string
    albumId: string | null
    origin?: Network | "FERIDINHA" | null
    deleteCode?: string
}

export type Album = { id: string; name: string; uploads: Upload[] }

export type History = {
    user: { name: string; profileImage: string }
    uploads: Upload[]
    albums: { id: string; name: string }[]
}
