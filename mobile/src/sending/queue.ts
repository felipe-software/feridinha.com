import { randomUUID } from "expo-crypto"
import { ToastAndroid } from "react-native"
import { getToken } from "@/auth/session"
import { keepLocalFile } from "@/history/localFiles"
import { SessionOverError } from "@/history/requestHistory"
import { addUpload, endSession } from "@/history/store"
import { messages } from "@/i18n"
import { ImportError, PermanentError } from "@/import/importPost"
import type { PickedFile } from "@/sending/pickFiles"
import { sendFile } from "@/sending/sendFile"
import { createStore } from "@/store/createStore"

export type Sending = PickedFile & {
    progress: number
    status: "waiting" | "running" | "failed"
    error?: { message: string; canRetry: boolean }
}

type Queue = { ids: string[]; sendings: ReadonlyMap<string, Sending> }

const EMPTY_QUEUE: Queue = { ids: [], sendings: new Map() }

const queue = createStore(() => EMPTY_QUEUE)
let isRunning = false

const update = (id: string, change: Partial<Sending>) => {
    const { ids, sendings } = queue.get()
    const sending = sendings.get(id)
    if (sending) queue.set({ ids, sendings: new Map(sendings).set(id, { ...sending, ...change }) })
}

export const dropSending = (id: string) => {
    const { ids, sendings } = queue.get()
    queue.set({
        ids: ids.filter((other) => other !== id),
        sendings: new Map([...sendings].filter(([other]) => other !== id)),
    })
}

export const dropAllSendings = () => queue.set(EMPTY_QUEUE)

const stopWithoutSession = async () => {
    dropAllSendings()
    ToastAndroid.show(messages.sessionOver, ToastAndroid.LONG)
    await endSession()
}

const send = async (id: string, sending: Sending) => {
    update(id, { status: "running", progress: 0, error: undefined })
    const token = await getToken()
    if (!token) return dropAllSendings()
    try {
        const file = await sendFile(sending, token, (progress) => update(id, { progress }))
        if (!queue.get().sendings.has(id)) return
        keepLocalFile(file.name, sending.uri)
        dropSending(id)
        addUpload(file)
    } catch (error) {
        const isStillSending = queue.get().sendings.has(id)
        if (error instanceof SessionOverError) return isStillSending ? stopWithoutSession() : undefined
        const message = error instanceof ImportError ? error.message : messages.error
        update(id, { status: "failed", error: { message, canRetry: !(error instanceof PermanentError) } })
    }
}

const findNext = () => {
    const { ids, sendings } = queue.get()
    return ids.findLast((id) => sendings.get(id)?.status === "waiting")
}

const run = async () => {
    if (isRunning) return
    isRunning = true
    try {
        for (let id = findNext(); id; id = findNext()) await send(id, queue.get().sendings.get(id)!)
    } finally {
        isRunning = false
    }
}

export const addSendings = (files: PickedFile[]) => {
    const { ids, sendings } = queue.get()
    const added = files.map((file) => ({ id: randomUUID(), file }))
    added.forEach(({ id, file }) => keepLocalFile(id, file.uri))
    const waiting = added.map(({ id, file }): [string, Sending] => [id, { ...file, progress: 0, status: "waiting" }])
    queue.set({
        ids: [...added.map(({ id }) => id).reverse(), ...ids],
        sendings: new Map([...sendings, ...waiting]),
    })
    run()
}

export const retrySending = (id: string) => {
    update(id, { status: "waiting", error: undefined })
    run()
}

export const useSendingIds = () => queue.useValue(({ ids }) => ids)
export const useSending = (id: string) => queue.useValue(({ sendings }) => sendings.get(id))
