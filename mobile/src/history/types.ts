import type { LinkedAccount } from "@/auth/types"

export type Network = "INSTAGRAM" | "TIKTOK" | "TWITTER" | "REDDIT"

export type Upload = {
    name: string
    mimeType: string
    size: number
    createdAt: string
    albumId: string | null
    origin?: Network | "FERIDINHA" | null
    deleteCode?: string
    description?: string | null
}

export type Album = { id: string; name: string; uploads: Upload[] }

export type Achievement = {
    id: string
    name: string
    description?: string | null
    image?: string | null
    isUnlocked: boolean
}

export type History = {
    user: { name: string; profileImage: string; createdAt?: string }
    uploads: Upload[]
    albums: { id: string; name: string }[]
    achievements?: Achievement[]
    linkedAccounts?: LinkedAccount[]
}
