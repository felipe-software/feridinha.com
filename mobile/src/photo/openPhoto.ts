import type { ImageRef } from "expo-image"
import { useSyncExternalStore } from "react"
import type { Upload } from "@/history/types"
import type { FindCell, Rect } from "@/photo/rect"

export type OpenPhoto = { name: string; uploads: Upload[]; findCell: FindCell; thumb?: ImageRef }
type PhotoCell = { upload: Upload; rect: Rect }

let openPhoto: OpenPhoto = { name: "", uploads: [], findCell: async () => undefined }
let photoCell: PhotoCell | undefined
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

export const getOpenPhoto = () => openPhoto

export const setOpenPhoto = (photo: OpenPhoto) => {
    openPhoto = photo
}

export const setPhotoCell = (cell?: PhotoCell) => {
    photoCell = cell
    listeners.forEach((listener) => listener())
}

export const usePhotoCell = () => useSyncExternalStore(subscribe, () => photoCell)
