import { API_URL } from "@/config"
import type { History, Upload } from "@/history/types"

type Deletable = { deletedAt: string | null }

type HistoryResponse =
    | {
          success: true
          data: {
              name: string
              profileImage: string
              uploads: (Upload & Deletable)[]
              albums: (History["albums"][number] & Deletable)[]
              renewedToken?: string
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

export const parseHistory = (response: string): { history: History; renewedToken?: string } => {
    const body: HistoryResponse = JSON.parse(response)
    if (!body.success) throw new Error("The history request failed")

    const { name, profileImage, uploads, albums, renewedToken } = body.data
    const history = {
        user: { name, profileImage },
        uploads: uploads.filter(isKept).map(({ name, mimeType, size, createdAt, albumId, origin, deleteCode }) => ({
            name,
            mimeType,
            size,
            createdAt,
            albumId,
            origin,
            deleteCode,
        })),
        albums: albums.filter(isKept).map(({ id, name }) => ({ id, name })),
    }
    return { history, renewedToken }
}
