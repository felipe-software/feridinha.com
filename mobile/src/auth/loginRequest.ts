import { useSyncExternalStore } from "react"

let pendingLink: string | undefined
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

export const requestLogin = (link?: string) => {
    pendingLink = link
    listeners.forEach((listener) => listener())
}

export const useLoginRequest = () => useSyncExternalStore(subscribe, () => pendingLink)
