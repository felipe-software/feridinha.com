import { useCallback, useEffect, useState } from "react"
import type { FlatList } from "react-native"
import { scrollTo, useAnimatedRef, useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated"
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets"
import type { Upload } from "@/history/types"

type Driver = "pager" | "strip" | "tap"
type Options = { firstIndex: number; count: number; pageWidth: number; stripStep: number }

const REST_DISTANCE = 0.005

export const usePhotoScroll = ({ firstIndex, count, pageWidth, stripStep }: Options) => {
    const [index, setIndex] = useState(firstIndex)
    const [settledIndex, setSettledIndex] = useState(firstIndex)
    const [isScrubbing, setIsScrubbing] = useState(false)
    const pager = useAnimatedRef<FlatList<Upload>>()
    const strip = useAnimatedRef<FlatList<Upload>>()
    const position = useSharedValue(firstIndex)
    const nearest = useSharedValue(firstIndex)
    const settled = useSharedValue(firstIndex)
    const driver = useSharedValue<Driver | undefined>(undefined)

    const show = useCallback(
        (next: number) => {
            "worklet"
            if (next === nearest.value) return
            nearest.value = next
            scheduleOnRN(setIndex, next)
        },
        [nearest],
    )

    const settle = useCallback(
        (next: number) => {
            "worklet"
            if (next === settled.value) return
            settled.value = next
            scheduleOnRN(setSettledIndex, next)
        },
        [settled],
    )

    const onPagerScroll = useAnimatedScrollHandler(
        {
            onBeginDrag: () => {
                driver.value = "pager"
                scheduleOnRN(setIsScrubbing, false)
            },
            onScroll: ({ contentOffset }) => {
                if (driver.value !== "pager") return
                const next = contentOffset.x / pageWidth
                const page = Math.round(next)
                position.value = next
                scrollTo(strip, next * stripStep, 0, false)
                show(page)
                if (Math.abs(next - page) < REST_DISTANCE) settle(page)
            },
        },
        [pageWidth, settle, show, stripStep],
    )

    const onStripScroll = useAnimatedScrollHandler(
        {
            onBeginDrag: () => {
                driver.value = "strip"
                scheduleOnRN(setIsScrubbing, true)
            },
            onScroll: ({ contentOffset }) => {
                if (driver.value !== "strip" && driver.value !== "tap") return
                position.value = contentOffset.x / stripStep
                const page = Math.round(position.value)
                if (driver.value === "tap" || page === nearest.value) return
                show(page)
                scrollTo(pager, page * pageWidth, 0, false)
            },
            onMomentumEnd: () => {
                if (driver.value === "pager") scrollTo(strip, position.value * stripStep, 0, false)
                if (driver.value !== "strip") return
                settle(nearest.value)
                scheduleOnRN(setIsScrubbing, false)
            },
        },
        [pageWidth, settle, show, stripStep],
    )

    const select = useCallback(
        (next: number) => {
            setIsScrubbing(false)
            scheduleOnUI(() => {
                "worklet"
                const isNeighbor = Math.abs(next - nearest.value) === 1
                driver.value = isNeighbor ? "pager" : "tap"
                scrollTo(pager, next * pageWidth, 0, isNeighbor)
                if (isNeighbor) return
                show(next)
                settle(next)
                scrollTo(strip, next * stripStep, 0, true)
            })
        },
        [driver, nearest, pageWidth, pager, settle, show, strip, stripStep],
    )

    useEffect(() => {
        const last = count - 1
        scheduleOnUI(() => {
            "worklet"
            if (last < 0 || nearest.value <= last) return
            position.value = last
            scrollTo(pager, last * pageWidth, 0, false)
            scrollTo(strip, last * stripStep, 0, false)
            show(last)
            settle(last)
        })
    }, [count, nearest, pageWidth, pager, position, settle, show, strip, stripStep])

    return { index, settledIndex, isScrubbing, position, pager, strip, onPagerScroll, onStripScroll, select }
}
