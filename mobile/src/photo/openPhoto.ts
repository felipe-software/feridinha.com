import type { Upload } from "@/history/types"
import { createStore } from "@/store/createStore"

export type OpenPhoto = {
    name: string
    uploads: Upload[]
    group: string
    onSettle: (name: string) => void
}

const photo = createStore<OpenPhoto | undefined>(() => undefined)

export const openPhoto = (next: OpenPhoto) => {
    if (!photo.get()) photo.set(next)
}

export const forgetPhoto = () => photo.set(undefined)

export const useOpenPhoto = photo.useState
