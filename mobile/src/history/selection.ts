import { createStore } from "@/store/createStore"

const NONE: ReadonlySet<string> = new Set()

const selection = createStore(() => NONE)

export const toggleSelected = (name: string) => {
    const names = new Set(selection.get())
    if (!names.delete(name)) names.add(name)
    selection.set(names)
}

export const clearSelection = () => selection.set(NONE)

export const isSelecting = () => selection.get().size > 0

export const useSelection = selection.useState
export const useIsSelecting = () => selection.useSelected((names) => names.size > 0)
