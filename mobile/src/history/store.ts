import { clearToken, getToken, hasToken } from "@/auth/session"
import { requestHistory, SessionOverError } from "@/history/requestHistory"
import { deleteSavedHistory, readSavedHistory, saveHistory } from "@/history/savedHistory"
import type { History, Upload } from "@/history/types"
import { createStore } from "@/store/createStore"

type HistoryState = { isLoggedIn: boolean; history?: History; hasError: boolean }

const unlistedUploads = new Map<string, Upload>()
const removedNames = new Set<string>()

const store = createStore<HistoryState>(() => {
    const isLoggedIn = hasToken()
    return { isLoggedIn, history: isLoggedIn ? readSavedHistory() : undefined, hasError: false }
})

const showHistory = (history: History) => {
    store.set({ isLoggedIn: true, history, hasError: false })
    saveHistory(history)
}

const sortNewestFirst = (uploads: Upload[]) =>
    uploads
        .map((upload) => ({ upload, time: Date.parse(upload.createdAt) }))
        .sort((a, b) => b.time - a.time)
        .map(({ upload }) => upload)

export const startSession = () => store.set({ isLoggedIn: true, hasError: false })

export const endSession = async () => {
    unlistedUploads.clear()
    removedNames.clear()
    store.set({ isLoggedIn: false, hasError: false })
    deleteSavedHistory()
    await clearToken()
}

const loadHistory = async (token: string) => {
    try {
        return await requestHistory(token)
    } catch (error) {
        if (error instanceof SessionOverError) await endSession()
        else store.set({ ...store.get(), hasError: true })
    }
}

export const refreshHistory = async () => {
    const token = await getToken()
    if (!token) return
    const history = await loadHistory(token)
    const isSameSession = token === (await getToken())
    if (!history || !isSameSession) return
    history.uploads.forEach(({ name }) => unlistedUploads.delete(name))
    const listedUploads = history.uploads.filter(({ name }) => !removedNames.has(name))
    showHistory({ ...history, uploads: sortNewestFirst([...unlistedUploads.values(), ...listedUploads]) })
}

export const addUpload = ({ name, mimeType, size }: Pick<Upload, "name" | "mimeType" | "size">) => {
    const upload: Upload = { name, mimeType, size, createdAt: new Date().toISOString(), albumId: null }
    unlistedUploads.set(name, upload)
    const { history } = store.get()
    if (history) showHistory({ ...history, uploads: [upload, ...history.uploads] })
}

export const removeUpload = (name: string) => {
    unlistedUploads.delete(name)
    removedNames.add(name)
    const { history } = store.get()
    if (history) showHistory({ ...history, uploads: history.uploads.filter((upload) => upload.name !== name) })
}

export const getHistory = () => store.get().history

export const useHistory = () => store.useValue((state) => state)
