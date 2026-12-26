import { SESSION_COOKIE } from "@/config/cookies"
import type { ServerSession } from "@/hooks/useSession"
import type { UserData } from "@/hooks/useUserDataStore"
import type { Album, ApiKey, ApiResponse, HomeReviews } from "@/services/api"
import { cookies, headers } from "next/headers"
import { userAgent } from "next/server"

const API_URL = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL
const REQUEST_TIMEOUT_MS = 2_000

interface ServerApiResult<T> {
    status: number
    data?: T
}

const fetchFromApi = async <T>(path: string): Promise<ServerApiResult<T> | null> => {
    const token = (await cookies()).get(SESSION_COOKIE)?.value
    const forwardedFor = (await headers()).get("x-forwarded-for")

    try {
        const response = await fetch(`${API_URL}${path}`, {
            cache: "no-store",
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
            headers: {
                ...(token && { Authorization: token }),
                ...(forwardedFor && { "x-forwarded-for": forwardedFor }),
            },
        })
        const body = (await response.json()) as ApiResponse<T>
        return { status: response.status, data: body.success ? body.data : undefined }
    } catch (error) {
        console.error(`Server request to ${path} failed`, error)
        return null
    }
}

const isDocumentRequest = async () => (await headers()).get("sec-fetch-dest") !== "empty"

const fetchDocumentData = async <T>(path: string): Promise<T | undefined> => {
    if (!(await isDocumentRequest())) return undefined
    return (await fetchFromApi<T>(path))?.data
}

const fetchPrivateDocumentData = async <T>(path: string): Promise<T | undefined> => {
    if (!(await cookies()).has(SESSION_COOKIE)) return undefined
    return fetchDocumentData<T>(path)
}

export const getServerSession = async (): Promise<ServerSession> => {
    if (!(await cookies()).has(SESSION_COOKIE)) return { isLoggedIn: false, readableLimit: null }

    const result = await fetchFromApi<{ readableLimit: number }>("/login/session")
    return {
        isLoggedIn: result?.status !== 401,
        readableLimit: result?.data?.readableLimit ?? null,
    }
}

export const getInitialHomeReviews = () => fetchDocumentData<HomeReviews>("/feedback/home-reviews")

export const getInitialUserData = () => fetchPrivateDocumentData<UserData>("/login/validate")

export const getInitialApiKeys = () => fetchPrivateDocumentData<ApiKey[]>("/api-key/list")

export const getInitialMyAlbums = () => fetchPrivateDocumentData<Album[]>("/album/list-my")

export const getInitialAlbum = async (albumId: string) => {
    const { isBot } = userAgent({ headers: await headers() })
    if (isBot) return undefined
    return fetchDocumentData<Album>(`/album/${encodeURIComponent(albumId)}`)
}
