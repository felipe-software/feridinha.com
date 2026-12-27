import { useCallback, useSyncExternalStore } from "react"

const UNKNOWN_RATIO = 1

const ratios = new Map<string, number>()
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

export const keepMediaRatio = (name: string, { width, height }: { width: number; height: number }) => {
    if (ratios.has(name) || !width || !height) return
    ratios.set(name, width / height)
    listeners.forEach((listener) => listener())
}

export const hasMediaRatio = (name: string) => ratios.has(name)

export const useMediaRatio = (name: string) =>
    useSyncExternalStore(
        subscribe,
        useCallback(() => ratios.get(name) ?? UNKNOWN_RATIO, [name]),
    )
