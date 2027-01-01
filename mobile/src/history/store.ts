import { clearToken, getToken, hasToken, saveToken } from "@/auth/session"
import { parseHistory, requestHistory, SessionOverError } from "@/history/requestHistory"
import { deleteSavedHistory, getSavedVersion, readSavedHistory, saveHistory } from "@/history/savedHistory"
import type { History, Upload } from "@/history/types"
import { createStore } from "@/store/createStore"

type HistoryState = { isLoggedIn: boolean; history?: History; hasError: boolean; refreshes: number }

const unlistedUploads = new Map<string, Upload>()
const removedNames = new Set<string>()
let savedVersion = 0
let shownResponse: string | undefined
let running: { token: string; refresh: Promise<void> } | undefined

const readHistory = () => {
    savedVersion = getSavedVersion()
    return readSavedHistory()
}

const readState = (): HistoryState => {
    const isLoggedIn = hasToken()
    return { isLoggedIn, history: isLoggedIn ? readHistory() : undefined, hasError: false, refreshes: 0 }
}

const store = createStore(readState)

const update = (change: Partial<HistoryState>) => store.set({ ...store.get(), ...change })

const showHistory = (history: History) => {
    update({ isLoggedIn: true, history, hasError: false })
    saveHistory(history)
}

const sortNewestFirst = (uploads: Upload[]) =>
    uploads
        .map((upload) => ({ upload, time: Date.parse(upload.createdAt) }))
        .sort((a, b) => b.time - a.time)
        .map(({ upload }) => upload)

const forgetSession = () => {
    unlistedUploads.clear()
    removedNames.clear()
    shownResponse = undefined
}

export const startSession = () => {
    forgetSession()
    store.set({ isLoggedIn: true, hasError: false, refreshes: 0 })
}

export const endSession = () => {
    forgetSession()
    clearToken()
    deleteSavedHistory()
    store.set({ isLoggedIn: false, hasError: false, refreshes: 0 })
}

export const syncHistory = () => {
    const { isLoggedIn, history } = store.get()
    if (isLoggedIn !== hasToken()) {
        forgetSession()
        return store.set(readState())
    }
    if (!isLoggedIn || getSavedVersion() === savedVersion) return

    const savedHistory = readHistory()
    if (!savedHistory) return
    const knownNames = new Set(history?.uploads.map(({ name }) => name))
    const newUploads = savedHistory.uploads.filter(({ name }) => !knownNames.has(name))
    if (history && !newUploads.length) return
    newUploads.forEach((upload) => unlistedUploads.set(upload.name, upload))
    shownResponse = undefined
    update({ history: savedHistory })
}

const showResponse = (response: string) => {
    if (response === shownResponse) return
    const { history, renewedToken } = parseHistory(response)
    history.uploads.forEach(({ name }) => unlistedUploads.delete(name))
    const listedUploads = history.uploads.filter(({ name }) => !removedNames.has(name))
    showHistory({ ...history, uploads: sortNewestFirst([...unlistedUploads.values(), ...listedUploads]) })
    shownResponse = unlistedUploads.size ? undefined : response
    if (renewedToken) saveToken(renewedToken)
}

const loadHistory = async (token: string) => {
    try {
        const response = await requestHistory(token)
        if (token !== getToken()) return
        showResponse(response)
        update({ hasError: false, refreshes: store.get().refreshes + 1 })
    } catch (error) {
        if (token !== getToken()) return
        if (error instanceof SessionOverError) endSession()
        else update({ hasError: true })
    }
}

export const refreshHistory = () => {
    const token = getToken()
    if (!token) return Promise.resolve()
    if (running?.token === token) return running.refresh

    const refresh = loadHistory(token).finally(() => {
        if (running?.refresh === refresh) running = undefined
    })
    running = { token, refresh }
    return refresh
}

export const reloadHistory = async () => {
    await running?.refresh
    return refreshHistory()
}

export const addUpload = ({ name, mimeType, size, origin }: Pick<Upload, "name" | "mimeType" | "size" | "origin">) => {
    syncHistory()
    const upload: Upload = { name, mimeType, size, createdAt: new Date().toISOString(), albumId: null, origin }
    unlistedUploads.set(name, upload)
    shownResponse = undefined
    const { history } = store.get()
    if (history) showHistory({ ...history, uploads: [upload, ...history.uploads] })
}

export const removeUpload = (name: string) => {
    unlistedUploads.delete(name)
    removedNames.add(name)
    shownResponse = undefined
    const { history } = store.get()
    if (history) showHistory({ ...history, uploads: history.uploads.filter((upload) => upload.name !== name) })
}

export const changeUploads = (names: string[], change: Partial<Upload>) => {
    const apply = (upload: Upload) => (names.includes(upload.name) ? { ...upload, ...change } : upload)
    unlistedUploads.forEach((upload, name) => unlistedUploads.set(name, apply(upload)))
    shownResponse = undefined
    const { history } = store.get()
    if (history) showHistory({ ...history, uploads: history.uploads.map(apply) })
}

export const saveAlbum = (id: string, name: string) => {
    shownResponse = undefined
    const { history } = store.get()
    if (!history) return
    const others = history.albums.filter((album) => album.id !== id)
    showHistory({ ...history, albums: [...others, { id, name }] })
}

export const getHistory = () => store.get().history

export const useHistory = store.useState
export const useUpload = (name: string) =>
    store.useSelected(({ history }) => history?.uploads.find((upload) => upload.name === name))
export const useIsLoggedIn = () => store.useSelected(({ isLoggedIn }) => isLoggedIn)
export const useRefreshes = () => store.useSelected(({ refreshes }) => refreshes)
