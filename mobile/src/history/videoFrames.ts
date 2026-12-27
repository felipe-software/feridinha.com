import { useRecyclingState } from "@shopify/flash-list"
import { useEffect } from "react"
import { getUploadSource } from "@/history/localFiles"
import { useHistory } from "@/history/store"
import videoFrame, { type VideoFrame } from "@/native/videoFrame"

const MAX_RUNNING = 3

type Listener = (frame: VideoFrame | null) => void

const frames = new Map<string, VideoFrame>()
const waiting = new Map<string, Set<Listener>>()
const running = new Map<string, Set<Listener>>()

const runNext = async () => {
    const next = [...waiting].at(-1)
    if (!next || running.size >= MAX_RUNNING) return
    const [name, listeners] = next
    waiting.delete(name)
    running.set(name, listeners)
    const frame = await videoFrame.read(getUploadSource(name), name).catch(() => null)
    if (frame) frames.set(name, frame)
    running.delete(name)
    listeners.forEach((listener) => listener(frame))
    runNext()
}

const requestFrame = (name: string, listener: Listener) => {
    const listeners = running.get(name) ?? waiting.get(name) ?? new Set()
    listeners.add(listener)
    if (!running.has(name)) waiting.set(name, listeners)
    runNext()
    return () => {
        listeners.delete(listener)
        if (!listeners.size) waiting.delete(name)
    }
}

export const useVideoFrame = (name: string, isNeeded: boolean) => {
    const { history } = useHistory()
    const [frame, setFrame] = useRecyclingState<VideoFrame | null | undefined>(frames.get(name), [name, history])
    useEffect(
        () => (isNeeded && !frames.has(name) ? requestFrame(name, setFrame) : undefined),
        [name, history, isNeeded, setFrame],
    )
    return frames.get(name) ?? frame
}
