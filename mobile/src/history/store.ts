import { useSyncExternalStore } from "react"
import { clearToken, getToken, hasToken } from "@/auth/session"
import { requestHistory, SessionOverError } from "@/history/requestHistory"
import { deleteSavedHistory, readSavedHistory, saveHistory } from "@/history/savedHistory"
import type { History, Upload } from "@/history/types"

type HistoryState = { isLoggedIn: boolean; history?: History; hasError: boolean }

let state: HistoryState | undefined
const unlistedUploads = new Map<string, Upload>()
const listeners = new Set<() => void>()

const readInitialState = (): HistoryState => {
    const isLoggedIn = hasToken()
    return { isLoggedIn, history: isLoggedIn ? readSavedHistory() : undefined, hasError: false }
}

const getState = () => {
    state ??= readInitialState()
    return state
}

const setState = (next: HistoryState) => {
    state = next
    listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

const showHistory = (history: History) => {
    setState({ isLoggedIn: true, history, hasError: false })
    saveHistory(history)
}

const sortNewestFirst = (uploads: Upload[]) =>
    uploads
        .map((upload) => ({ upload, time: Date.parse(upload.createdAt) }))
        .sort((a, b) => b.time - a.time)
        .map(({ upload }) => upload)

export const startSession = () => setState({ isLoggedIn: true, hasError: false })

export const endSession = async () => {
    unlistedUploads.clear()
    setState({ isLoggedIn: false, hasError: false })
    deleteSavedHistory()
    await clearToken()
}

const loadHistory = async (token: string) => {
    try {
        return await requestHistory(token)
    } catch (error) {
        if (error instanceof SessionOverError) await endSession()
        else setState({ ...getState(), hasError: true })
    }
}

export const refreshHistory = async () => {
    const token = await getToken()
    if (!token) return
    const history = await loadHistory(token)
    const isSameSession = token === (await getToken())
    if (!history || !isSameSession) return
    history.uploads.forEach(({ name }) => unlistedUploads.delete(name))
    showHistory({ ...history, uploads: sortNewestFirst([...unlistedUploads.values(), ...history.uploads]) })
}

export const addUpload = ({ name, mimeType, size }: Pick<Upload, "name" | "mimeType" | "size">) => {
    const upload: Upload = { name, mimeType, size, createdAt: new Date().toISOString(), albumId: null }
    unlistedUploads.set(name, upload)
    const { history } = getState()
    if (history) showHistory({ ...history, uploads: [upload, ...history.uploads] })
}

export const removeUpload = (name: string) => {
    unlistedUploads.delete(name)
    const { history } = getState()
    if (history) showHistory({ ...history, uploads: history.uploads.filter((upload) => upload.name !== name) })
}

export const getHistory = () => getState().history

export const useHistory = () => useSyncExternalStore(subscribe, getState)
