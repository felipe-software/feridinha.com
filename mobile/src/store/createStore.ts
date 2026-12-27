import { useSyncExternalStore } from "react"

export const createStore = <T>(getInitial: () => T) => {
    let current: { value: T } | undefined
    const listeners = new Set<() => void>()

    const get = () => {
        current ??= { value: getInitial() }
        return current.value
    }

    const set = (value: T) => {
        current = { value }
        listeners.forEach((listener) => listener())
    }

    const subscribe = (listener: () => void) => {
        listeners.add(listener)
        return () => {
            listeners.delete(listener)
        }
    }

    const useValue = <S>(select: (value: T) => S) => useSyncExternalStore(subscribe, () => select(get()))

    return { get, set, useValue }
}
