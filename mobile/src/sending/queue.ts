import { Device } from "app-device"
import type { PickedFile } from "app-transfers"
import { getToken } from "@/auth/session"
import { keepLocalFile } from "@/history/localFiles"
import { SessionOverError } from "@/history/requestHistory"
import { addUpload, endSession } from "@/history/store"
import { messages } from "@/i18n"
import { ImportError, PermanentError } from "@/import/errors"
import { sendFile } from "@/sending/sendFile"
import { createStore } from "@/store/createStore"

export type Sending = PickedFile & {
    id: string
    progress: number
    status: "waiting" | "running" | "failed"
    error?: { message: string; canRetry: boolean }
}

type Queue = { ids: string[]; sendings: ReadonlyMap<string, Sending> }

const EMPTY: Queue = { ids: [], sendings: new Map() }

const queue = createStore(() => EMPTY)
let isRunning = false

const find = (id: string) => queue.get().sendings.get(id)

const update = (id: string, change: Partial<Sending>) => {
    const { ids, sendings } = queue.get()
    const sending = sendings.get(id)
    if (sending) queue.set({ ids, sendings: new Map(sendings).set(id, { ...sending, ...change }) })
}

export const dropSending = (id: string) => {
    const { ids, sendings } = queue.get()
    const others = new Map(sendings)
    others.delete(id)
    queue.set({ ids: ids.filter((other) => other !== id), sendings: others })
}

export const dropAllSendings = () => queue.set(EMPTY)

const stopWithoutSession = () => {
    dropAllSendings()
    endSession()
    Device.showToast(messages.sessionOver)
}

const send = async (sending: Sending) => {
    const { id, uri } = sending
    const token = getToken()
    if (!token) return dropAllSendings()
    update(id, { status: "running", progress: 0, error: undefined })
    try {
        const file = await sendFile(sending, token, (progress) => update(id, { progress }))
        if (!find(id)) return
        keepLocalFile(file.name, uri)
        dropSending(id)
        addUpload(file)
    } catch (error) {
        if (!find(id)) return
        if (error instanceof SessionOverError) return stopWithoutSession()
        const isExpected = error instanceof ImportError
        if (!isExpected) reportError(error)
        const message = isExpected ? error.message : messages.error
        update(id, { status: "failed", error: { message, canRetry: !(error instanceof PermanentError) } })
    }
}

const findNext = () => {
    const { ids, sendings } = queue.get()
    const id = ids.findLast((id) => sendings.get(id)?.status === "waiting")
    return id ? sendings.get(id) : undefined
}

const run = async () => {
    if (isRunning) return
    isRunning = true
    for (let next = findNext(); next; next = findNext()) await send(next)
    isRunning = false
}

export const addSendings = (files: PickedFile[]) => {
    const { ids, sendings } = queue.get()
    const added = files.map((file): Sending => ({
        ...file,
        id: Device.randomUUID(),
        progress: 0,
        status: "waiting",
    }))
    const addedIds = added.map(({ id }) => id).reverse()
    const addedEntries = added.map((sending): [string, Sending] => [sending.id, sending])
    queue.set({ ids: [...addedIds, ...ids], sendings: new Map([...sendings, ...addedEntries]) })
    run()
}

export const retrySending = (id: string) => {
    update(id, { status: "waiting", error: undefined })
    run()
}

export const useSendingIds = () => queue.useSelected(({ ids }) => ids)
export const useSending = (id: string) => queue.useSelected(({ sendings }) => sendings.get(id))
