import type { LinkedAccount } from "@/auth/types"
import { API_URL } from "@/config"
import type { History, Upload } from "@/history/types"

type Deletable = { deletedAt: string | null }

type AchievementResponse = {
    id: string
    name: string
    description: string | null
    hiddenDescription: string | null
    secretUrl: string | null
    publicUrl: string | null
}

type HistoryResponse =
    | {
          success: true
          data: {
              name: string
              profileImage: string
              createdAt: string
              uploads: (Upload & Deletable)[]
              albums: (History["albums"][number] & Deletable)[]
              achievements: AchievementResponse[]
              authProviders: LinkedAccount[]
              renewedToken?: string
          }
      }
    | { success: false }

export class SessionOverError extends Error {}

const toAchievement = (achievement: AchievementResponse) => ({
    id: achievement.id,
    name: achievement.name,
    description: achievement.description ?? achievement.hiddenDescription,
    image: achievement.secretUrl ?? achievement.publicUrl,
    isUnlocked: achievement.description !== null,
})

const isKept = ({ deletedAt }: Deletable) => !deletedAt

export const requestHistory = async (token: string) => {
    const response = await fetch(`${API_URL}/login/validate`, { headers: { Authorization: `Bearer ${token}` } })
    if (response.status === 401) throw new SessionOverError()
    return response.text()
}

export const parseHistory = (response: string) => {
    const body: HistoryResponse = JSON.parse(response)
    if (!body.success) throw new Error("The history request failed")

    const { name, profileImage, createdAt, uploads, albums, achievements, authProviders, renewedToken } = body.data
    const history: History = {
        user: { name, profileImage, createdAt },
        uploads: uploads.filter(isKept).map((upload) => ({
            name: upload.name,
            mimeType: upload.mimeType,
            size: upload.size,
            createdAt: upload.createdAt,
            albumId: upload.albumId,
            origin: upload.origin,
            deleteCode: upload.deleteCode,
            description: upload.description,
        })),
        albums: albums.filter(isKept).map(({ id, name }) => ({ id, name })),
        achievements: achievements.map(toAchievement),
        linkedAccounts: authProviders,
    }
    return { history, renewedToken }
}
