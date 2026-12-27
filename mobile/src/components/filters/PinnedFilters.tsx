import { Motion } from "app-controls"
import { useSafeAreaInsets, View, type ViewRef } from "nitro-ui-renderer"
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref, type RefObject } from "react"
import FilterChips, { CHIPS_HEIGHT } from "@/components/filters/FilterChips"
import { FILTER_ITEMS } from "@/components/filters/filterItems"
import type { Filter } from "@/history/filters"
import { preloadImages } from "@/hooks/useLoadedImage"
import { useMotion } from "@/hooks/useMotion"
import { colors, fade } from "@/theme/colors"
import { EASE } from "@/theme/motion"

const FADE_SPACE = 40
const SHADE_BELOW_TOP = CHIPS_HEIGHT + FADE_SPACE
const SCROLL_START = 8
const FADING = { duration: 200, curve: EASE.out }
const ICONS = FILTER_ITEMS.flatMap(({ icon, selectedIcon }) => [icon, selectedIcon])

export type PinnedFiltersHandle = { followScroll: (offset: number) => void }

type Props = {
    ref?: Ref<PinnedFiltersHandle>
    row: RefObject<ViewRef | null>
    rowTop: number
    filter: Filter
    onChange: (filter: Filter) => void
}

const PinnedFilters = ({ ref, row, rowTop, filter, onChange }: Props) => {
    const { top } = useSafeAreaInsets()
    const [isScrolled, setIsScrolled] = useState(false)
    const bar = useRef<ViewRef>(null)
    const scrollOffset = useRef(0)
    const isPinned = useRef(false)
    const shade = useMotion({ opacity: isScrolled ? 1 : 0 }, FADING)

    const place = () => {
        if (!bar.current) return
        Motion.set(bar.current, { y: isPinned.current ? 0 : -top - CHIPS_HEIGHT })
        if (row.current) Motion.set(row.current, { opacity: isPinned.current ? 0 : 1 })
    }

    const followScroll = (offset: number) => {
        scrollOffset.current = offset
        setIsScrolled(offset > SCROLL_START)
        const isResting = rowTop > 0 && Math.abs(rowTop - offset) < 1
        const shouldPin = isResting ? isPinned.current : offset > rowTop
        const spaceAboveRow = Math.max(0, rowTop - offset)
        const shadeOffset = Math.min(spaceAboveRow, FADE_SPACE) - SHADE_BELOW_TOP
        if (!shouldPin && shade.current) Motion.set(shade.current, { y: shadeOffset })

        if (shouldPin === isPinned.current) return
        if (shouldPin && shade.current) Motion.animate(shade.current, { y: 0 }, FADING)
        isPinned.current = shouldPin
        if (row.current && bar.current) {
            const [shown, next] = shouldPin ? [row.current, bar.current] : [bar.current, row.current]
            Motion.copyScroll(shown, next)
        }
        place()
    }

    useImperativeHandle(ref, () => ({ followScroll }), [rowTop, top])

    useLayoutEffect(() => {
        place()
        followScroll(scrollOffset.current)
    }, [rowTop, top])

    useEffect(() => preloadImages(ICONS), [])

    return (
        <>
            <View
                ref={shade}
                isUserInteractionEnabled={false}
                layout={{ position: "absolute", top: 0, right: 0, left: 0, height: top + SHADE_BELOW_TOP }}
                style={{
                    background: {
                        type: "linear-gradient",
                        colors: [fade(colors.baseDark, 0.95), fade(colors.baseDark, 0)],
                    },
                }}
            />
            <View ref={bar} layout={{ position: "absolute", top, right: 0, left: 0, height: CHIPS_HEIGHT }}>
                <FilterChips filter={filter} onChange={onChange} />
            </View>
        </>
    )
}

export default PinnedFilters
