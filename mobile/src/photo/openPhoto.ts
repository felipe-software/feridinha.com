import type { ImageRef } from "expo-image"
import type { Upload } from "@/history/types"
import type { FindCell, Rect } from "@/photo/rect"
import { createStore } from "@/store/createStore"

export type OpenPhoto = { name: string; uploads: Upload[]; findCell: FindCell; thumb?: ImageRef }
type PhotoCell = { upload: Upload; rect: Rect }

let openPhoto: OpenPhoto = { name: "", uploads: [], findCell: async () => undefined }
let isOpening = false
const photoCell = createStore<PhotoCell | undefined>(() => undefined)

export const getOpenPhoto = () => openPhoto

export const setOpenPhoto = (photo: OpenPhoto) => {
    openPhoto = photo
    isOpening = true
}

export const takeOpening = () => {
    const wasOpening = isOpening
    isOpening = false
    return wasOpening
}

export const setPhotoCell = (cell?: PhotoCell) => photoCell.set(cell)

export const usePhotoCell = () => photoCell.useValue((cell) => cell)
