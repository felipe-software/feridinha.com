import { ScrollView, ScrollViewContent, useSafeAreaInsets, View } from "nitro-ui-renderer"
import FilterChip, { CHIP_HEIGHT, CHIP_ROW_SIDE } from "@/components/filters/FilterChip"
import { FILTER_ITEMS } from "@/components/filters/filterItems"
import NetworkChips from "@/components/filters/NetworkChips"
import { isSocialFilter, type Filter } from "@/history/filters"
import { useMotion } from "@/hooks/useMotion"
import { colors, fade } from "@/theme/colors"
import { EASE } from "@/theme/motion"

const GAP = 8
const PADDING = 4
const BAR_HEIGHT = CHIP_HEIGHT + PADDING * 2
const FADE_SPACE = 40
const MAX_ROW_OVERFLOW = 1000
const FADING = { duration: 200, curve: EASE.out }

export const getFilterSpace = (topInset: number) => topInset + BAR_HEIGHT + PADDING

type Props = { filter: Filter; isScrolled: boolean; onChange: (filter: Filter) => void }

const FilterBar = ({ filter, isScrolled, onChange }: Props) => {
    const { top } = useSafeAreaInsets()
    const shade = useMotion({ opacity: isScrolled ? 1 : 0 }, FADING)
    const toggle = (next: Filter) => onChange(next === filter ? "all" : next)

    return (
        <>
            <View
                ref={shade}
                isUserInteractionEnabled={false}
                layout={{ position: "absolute", top: 0, right: 0, left: 0, height: top + BAR_HEIGHT + FADE_SPACE }}
                style={{
                    background: {
                        type: "linear-gradient",
                        colors: [fade(colors.baseDark, 0.95), fade(colors.baseDark, 0)],
                    },
                }}
            />
            <ScrollView
                showsHorizontalScrollIndicator={false}
                layout={{ position: "absolute", top, right: 0, left: 0, height: BAR_HEIGHT, flexDirection: "row" }}
            >
                <ScrollViewContent
                    layout={{
                        flexShrink: 0,
                        flexDirection: "row",
                        marginRight: -MAX_ROW_OVERFLOW,
                        gap: GAP,
                        paddingVertical: PADDING,
                        paddingHorizontal: CHIP_ROW_SIDE,
                    }}
                >
                    {FILTER_ITEMS.map(({ filter: item, label, icon, selectedIcon }) => (
                        <FilterChip
                            key={item}
                            icon={item === filter ? selectedIcon : icon}
                            label={label}
                            isSelected={item === filter}
                            shouldReveal={item === filter && item !== "social"}
                            onPress={() => toggle(item)}
                        />
                    ))}
                    {isSocialFilter(filter) && <NetworkChips filter={filter} gap={GAP} onToggle={toggle} />}
                </ScrollViewContent>
            </ScrollView>
        </>
    )
}

export default FilterBar
