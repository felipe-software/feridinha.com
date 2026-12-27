import { PhotoDeck } from "app-media"
import { useEffect, useState } from "react"
import { getMediaFile } from "@/history/mediaFile"
import type { Upload } from "@/history/types"
import type { OpenPhoto } from "@/photo/openPhoto"

const findIndex = ({ name, uploads }: OpenPhoto) =>
    Math.max(
        0,
        uploads.findIndex((upload) => upload.name === name),
    )

export const usePhotoDeck = (photo: OpenPhoto) => {
    const [uploads, setUploads] = useState(photo.uploads)
    const [index, setIndex] = useState(() => findIndex(photo))
    const [deck] = useState(() => new PhotoDeck(uploads.map(getMediaFile), index, photo.group))

    useEffect(() => {
        deck.onIndexChange = setIndex
        deck.onSettle = photo.onSettle
        return () => {
            deck.onIndexChange = undefined
            deck.onSettle = undefined
        }
    }, [deck, photo])

    const remove = (name: string) => {
        const others = uploads.filter((upload) => upload.name !== name)
        if (!others.length) return deck.close()
        setUploads(others)
        deck.setFiles(others.map(getMediaFile))
        setIndex(deck.index)
    }

    return { deck, upload: uploads[Math.min(index, uploads.length - 1)]!, remove }
}
