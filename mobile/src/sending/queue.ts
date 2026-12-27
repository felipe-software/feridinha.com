import { randomUUID } from "expo-crypto"
import { useCallback, useSyncExternalStore } from "react"
import { getToken } from "@/auth/session"
import { keepLocalFile } from "@/history/localFiles"
import { addUpload } from "@/history/store"
import { messages } from "@/i18n"
import { ImportError, PermanentError } from "@/import/importPost"
import type { PickedFile } from "@/sending/pickFiles"
import { sendFile } from "@/sending/sendFile"

export type Sending = PickedFile & {
    progress: number
    status: "waiting" | "running" | "failed"
    error?: { message: string; canRetry: boolean }
}

let ids: string[] = []
const sendings = new Map<string, Sending>()
const listeners = new Set<() => void>()
let isRunning = false

const notify = () => listeners.forEach((listener) => listener())

const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

const update = (id: string, change: Partial<Sending>) => {
    const sending = sendings.get(id)
    if (!sending) return
    sendings.set(id, { ...sending, ...change })
    notify()
}

export const dropSending = (id: string) => {
    ids = ids.filter((other) => other !== id)
    sendings.delete(id)
    notify()
}

const send = async (id: string) => {
    const sending = sendings.get(id)!
    update(id, { status: "running", progress: 0, error: undefined })
    try {
        const file = await sendFile(sending, await getToken(), (progress) => update(id, { progress }))
        if (!sendings.has(id)) return
        keepLocalFile(file.name, sending.uri)
        dropSending(id)
        addUpload(file)
    } catch (error) {
        const message = error instanceof ImportError ? error.message : messages.error
        update(id, { status: "failed", error: { message, canRetry: !(error instanceof PermanentError) } })
    }
}

const run = async () => {
    if (isRunning) return
    isRunning = true
    while (true) {
        const id = ids.findLast((id) => sendings.get(id)?.status === "waiting")
        if (!id) break
        await send(id)
    }
    isRunning = false
}

export const addSendings = (files: PickedFile[]) => {
    const added = files.map((file) => {
        const id = randomUUID()
        keepLocalFile(id, file.uri)
        sendings.set(id, { ...file, progress: 0, status: "waiting" })
        return id
    })
    ids = [...added.reverse(), ...ids]
    notify()
    run()
}

export const retrySending = (id: string) => {
    update(id, { status: "waiting", error: undefined })
    run()
}

export const dropAllSendings = () => {
    ids = []
    sendings.clear()
    notify()
}

const getIds = () => ids

export const useSendingIds = () => useSyncExternalStore(subscribe, getIds)
export const useSending = (id: string) =>
    useSyncExternalStore(
        subscribe,
        useCallback(() => sendings.get(id), [id]),
    )
