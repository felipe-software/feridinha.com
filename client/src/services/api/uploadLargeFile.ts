import type { ApiResponse, UploadResponse } from "@/services/api"
import { axiosClient } from "@/services/api/axiosClient"
import axios, { type AxiosProgressEvent } from "axios"

const PARALLEL_PARTS = 3
const RETRY_DELAYS_MS = [1000, 3000, 5000, 10000, 20000]

type FailedUpload = Extract<UploadResponse, { success: false }>

class RejectedUpload extends Error {
    constructor(readonly response: FailedUpload) {
        super(response.error)
    }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const postLarge = async <T extends ApiResponse<unknown> | UploadResponse>(path: string, body?: object) => {
    const { data, status } = await axiosClient.post<T | FailedUpload>(`/upload/large${path}`, body)
    if (status >= 500) throw new Error(`Upload request failed with status ${status}`)
    if (!data.success) throw new RejectedUpload(data as FailedUpload)
    return data as Extract<T, { success: true }>
}

const withRetries = async <T>(run: () => Promise<T>, signal?: AbortSignal): Promise<T> => {
    for (const delay of RETRY_DELAYS_MS) {
        try {
            return await run()
        } catch (error) {
            if (error instanceof RejectedUpload || signal?.aborted) throw error
            await wait(delay)
        }
    }
    return run()
}

const sendParts = async (
    file: File,
    { name, partSize }: { name: string; partSize: number },
    onProgress: (progress: AxiosProgressEvent) => void,
) => {
    const startedAt = Date.now()
    const partCount = Math.ceil(file.size / partSize)
    const loadedByPart = new Array<number>(partCount).fill(0)
    const abortController = new AbortController()
    const { signal } = abortController

    const updateProgress = (partIndex: number, partLoaded: number) => {
        loadedByPart[partIndex] = partLoaded
        const loaded = loadedByPart.reduce((total, bytes) => total + bytes, 0)
        const rate = loaded / ((Date.now() - startedAt) / 1000)
        onProgress({
            loaded,
            total: file.size,
            progress: loaded / file.size,
            bytes: loaded,
            rate,
            estimated: rate ? (file.size - loaded) / rate : undefined,
            upload: true,
            lengthComputable: true,
        })
    }

    const sendPart = async (partIndex: number) => {
        signal.throwIfAborted()
        const part = file.slice(partIndex * partSize, (partIndex + 1) * partSize)
        const { data } = await postLarge<ApiResponse<{ url: string }>>(`/${name}/parts/${partIndex + 1}`)
        await axios.put(data!.url, part, {
            signal,
            onUploadProgress: ({ loaded }) => updateProgress(partIndex, Math.min(loaded, part.size)),
        })
        updateProgress(partIndex, part.size)
    }

    const pendingParts = loadedByPart.keys()
    const sendPendingParts = async () => {
        for (const partIndex of pendingParts) await withRetries(() => sendPart(partIndex), signal)
    }

    try {
        await Promise.all(Array.from({ length: PARALLEL_PARTS }, sendPendingParts))
    } catch (error) {
        abortController.abort()
        throw error
    }
}

export const uploadLargeFile = async (
    file: File,
    onProgress: (progress: AxiosProgressEvent) => void,
): Promise<UploadResponse> => {
    try {
        const { data } = await postLarge<ApiResponse<{ name: string; partSize: number }>>("", {
            filename: file.name,
            size: file.size,
        })
        await sendParts(file, data!, onProgress)
        return await withRetries(() => postLarge<UploadResponse>(`/${data!.name}/complete`))
    } catch (error) {
        if (error instanceof RejectedUpload) return error.response
        throw error
    }
}
