import { useCallback, useRef, useState } from "react"
import type { FlatList, NativeScrollEvent, NativeSyntheticEvent } from "react-native"
import type { Upload } from "@/history/types"

type Driver = "pager" | "strip"
type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>

export const usePhotoIndex = (firstIndex: number, pageWidth: number, stripStep: number) => {
    const [index, setIndex] = useState(firstIndex)
    const [isScrubbing, setIsScrubbing] = useState(false)
    const pager = useRef<FlatList<Upload>>(null)
    const strip = useRef<FlatList<Upload>>(null)
    const driver = useRef<Driver>(undefined)
    const current = useRef(firstIndex)

    const change = useCallback((next: number) => {
        current.current = next
        setIndex(next)
    }, [])

    const readIndex = ({ nativeEvent: { contentOffset, contentSize } }: ScrollEvent, step: number, space: number) => {
        const last = Math.round((contentSize.width - space) / step)
        return Math.max(0, Math.min(last, Math.round(contentOffset.x / step)))
    }

    const onPagerScroll = (event: ScrollEvent) => {
        if (driver.current !== "pager") return
        const next = readIndex(event, pageWidth, pageWidth)
        if (next === current.current) return
        change(next)
        strip.current?.scrollToOffset({ offset: next * stripStep, animated: true })
    }

    const onStripScroll = (event: ScrollEvent) => {
        if (driver.current !== "strip") return
        const next = readIndex(event, stripStep, pageWidth)
        if (next === current.current) return
        change(next)
        pager.current?.scrollToOffset({ offset: next * pageWidth, animated: false })
    }

    const onPagerDragStart = () => {
        driver.current = "pager"
        setIsScrubbing(false)
    }

    const onStripDragStart = () => {
        driver.current = "strip"
        setIsScrubbing(true)
    }

    const stopScrubbing = () => setIsScrubbing(false)

    const select = useCallback(
        (next: number) => {
            const isNeighbor = Math.abs(next - current.current) === 1
            driver.current = undefined
            change(next)
            strip.current?.scrollToOffset({ offset: next * stripStep, animated: true })
            pager.current?.scrollToOffset({ offset: next * pageWidth, animated: isNeighbor })
        },
        [change, pageWidth, stripStep],
    )

    return {
        index,
        isScrubbing,
        pager,
        strip,
        select,
        onPagerScroll,
        onPagerDragStart,
        onStripScroll,
        onStripDragStart,
        stopScrubbing,
    }
}
