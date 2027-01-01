import { Device, Documents } from "app-device"
import { createStore } from "@/store/createStore"

type Likes = { visitorId: string; names: string[] }

const FILE = "likes.json"

const createLikes = () => {
    const likes: Likes = { visitorId: Device.randomUUID(), names: [] }
    Documents.write(FILE, JSON.stringify(likes))
    return likes
}

const readLikes = (): Likes => {
    try {
        const text = Documents.read(FILE)
        return text ? JSON.parse(text) : createLikes()
    } catch {
        return createLikes()
    }
}

const store = createStore(readLikes)

export const getVisitorId = () => store.get().visitorId

export const saveLike = (name: string, isLiked: boolean) => {
    const { visitorId, names } = store.get()
    const others = names.filter((other) => other !== name)
    const likes = { visitorId, names: isLiked ? [...others, name] : others }
    store.set(likes)
    Documents.write(FILE, JSON.stringify(likes))
}

export const useIsLiked = (name: string) => store.useSelected(({ names }) => names.includes(name))
