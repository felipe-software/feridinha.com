import { createStore } from "@/store/createStore"

const UNKNOWN_RATIO = 1

const ratios = createStore<ReadonlyMap<string, number>>(() => new Map())

export const hasMediaRatio = (name: string) => ratios.get().has(name)

export const keepMediaRatio = (name: string, { width, height }: { width: number; height: number }) => {
    if (hasMediaRatio(name) || !width || !height) return
    ratios.set(new Map(ratios.get()).set(name, width / height))
}

export const useMediaRatio = (name: string) => ratios.useValue((known) => known.get(name) ?? UNKNOWN_RATIO)
