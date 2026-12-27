import { API_URL } from "@/config"
import type { History, Upload } from "@/history/types"

type Deletable = { deletedAt: string | null }

type HistoryResponse =
    | {
          success: true
          data: {
              id: string
              name: string
              profileImage: string
              uploads: (Upload & Deletable)[]
              albums: (History["albums"][number] & Deletable)[]
          }
      }
    | { success: false }

export class SessionOverError extends Error {}

const isKept = ({ deletedAt }: Deletable) => !deletedAt

export const requestHistory = async (token: string) => {
    const response = await fetch(`${API_URL}/login/validate`, { headers: { Authorization: `Bearer ${token}` } })
    if (response.status === 401) throw new SessionOverError()
    return response.text()
}

export const parseHistory = (response: string): History => {
    const body: HistoryResponse = JSON.parse(response)
    if (!body.success) throw new Error("The history request failed")

    const { id: userId, name, profileImage, uploads, albums } = body.data
    return {
        user: { id: userId, name, profileImage },
        uploads: uploads.filter(isKept).map(({ name, mimeType, size, createdAt, albumId, deleteCode }) => ({
            name,
            mimeType,
            size,
            createdAt,
            albumId,
            deleteCode,
        })),
        albums: albums.filter(isKept).map(({ id, name }) => ({ id, name })),
    }
}
