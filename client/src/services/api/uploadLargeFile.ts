import useTokenStore from "@/hooks/useToken"
import { getStoredLocale } from "@/i18n/client"
import type { UploadResponse } from "@/services/api"
import { axiosClient } from "@/services/api/axiosClient"
import type { AxiosProgressEvent } from "axios"
import { DetailedError, Upload } from "tus-js-client"

const CHUNK_SIZE = 50 * 1024 * 1024
const RETRY_DELAYS = [0, 1000, 3000, 5000, 10000, 20000]
const RESULT_POLL_INTERVAL_MS = 2000
const MAX_FAILED_POLLS = 10

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const readServerError = (error: unknown): UploadResponse | null => {
    const body = error instanceof DetailedError ? error.originalResponse?.getBody() : null
    try {
        const response = JSON.parse(body || "null")
        return response?.success === false ? response : null
    } catch {
        return null
    }
}

const shouldRetry = (error: DetailedError) => {
    if (readServerError(error)) return false
    const status = error.originalResponse?.getStatus() ?? 0
    const isTemporaryConflict = status === 409 || status === 423
    return status < 400 || status >= 500 || isTemporaryConflict
}

const sendFile = (file: File, onProgress: (progress: AxiosProgressEvent) => void) =>
    new Promise<string>((resolve, reject) => {
        const startedAt = Date.now()
        const locale = getStoredLocale()
        const upload = new Upload(file, {
            endpoint: `${process.env.NEXT_PUBLIC_API_URL}/upload/tus`,
            chunkSize: CHUNK_SIZE,
            retryDelays: RETRY_DELAYS,
            onShouldRetry: shouldRetry,
            storeFingerprintForResuming: false,
            metadata: { filename: file.name },
            headers: {
                Authorization: `${useTokenStore.getState().token}`,
                "x-locale": locale,
                "Accept-Language": locale,
            },
            onProgress: (loaded, total) => {
                const elapsedSeconds = (Date.now() - startedAt) / 1000
                const rate = loaded / elapsedSeconds
                onProgress({
                    loaded,
                    total,
                    progress: loaded / total,
                    bytes: loaded,
                    rate,
                    estimated: rate ? (total - loaded) / rate : undefined,
                    upload: true,
                    lengthComputable: true,
                })
            },
            onSuccess: () => resolve(upload.url!.split("/").pop()!),
            onError: reject,
        })
        upload.start()
    })

const waitForResult = async (uploadId: string): Promise<UploadResponse> => {
    let failedPolls = 0
    while (failedPolls < MAX_FAILED_POLLS) {
        const response = await axiosClient.get(`/upload/tus/${uploadId}/result`).catch(() => null)
        const isUnreachable = !response || response.status >= 502
        if (!isUnreachable && response.status !== 202) return response.data
        failedPolls = isUnreachable ? failedPolls + 1 : 0
        await wait(RESULT_POLL_INTERVAL_MS)
    }
    throw new Error("Could not read the upload result")
}

export const uploadLargeFile = async (
    file: File,
    onProgress: (progress: AxiosProgressEvent) => void,
): Promise<UploadResponse> => {
    try {
        const uploadId = await sendFile(file, onProgress)
        return await waitForResult(uploadId)
    } catch (error) {
        const serverError = readServerError(error)
        if (serverError) return serverError
        throw error
    }
}
