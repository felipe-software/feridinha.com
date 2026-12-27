import { useSyncExternalStore } from "react"

export const createStore = <State>(readInitialState: () => State) => {
    let current: { state: State } | undefined
    const listeners = new Set<() => void>()

    const get = () => {
        current ??= { state: readInitialState() }
        return current.state
    }

    const set = (state: State) => {
        current = { state }
        listeners.forEach((listener) => listener())
    }

    const subscribe = (listener: () => void) => {
        listeners.add(listener)
        return () => {
            listeners.delete(listener)
        }
    }

    const useSelected = <Selected>(select: (state: State) => Selected) =>
        useSyncExternalStore(subscribe, () => select(get()))

    const useState = () => useSyncExternalStore(subscribe, get)

    return { get, set, useSelected, useState }
}
