import { ScrollView, ScrollViewContent } from "nitro-ui-renderer"
import FilterChip, { CHIP_HEIGHT, CHIP_ROW_SIDE } from "@/components/filters/FilterChip"
import { FILTER_ITEMS } from "@/components/filters/filterItems"
import NetworkChips from "@/components/filters/NetworkChips"
import { isSocialFilter, type Filter } from "@/history/filters"

const GAP = 8
const PADDING = 4
const MAX_ROW_OVERFLOW = 1000

export const CHIPS_HEIGHT = CHIP_HEIGHT + PADDING * 2

type Props = { filter: Filter; onChange: (filter: Filter) => void }

const FilterChips = ({ filter, onChange }: Props) => {
    const isSocial = isSocialFilter(filter)
    const select = (next: Filter) => {
        if (next !== filter) onChange(next)
    }

    return (
        <ScrollView
            showsHorizontalScrollIndicator={false}
            layout={{ flex: 0, height: CHIPS_HEIGHT, flexDirection: "row" }}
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
                {FILTER_ITEMS.map(({ filter: item, label, icon, selectedIcon }) => {
                    const isSelected = item === filter || (item === "social" && isSocial)
                    return (
                        <FilterChip
                            key={item}
                            icon={isSelected ? selectedIcon : icon}
                            label={label}
                            isSelected={isSelected}
                            shouldReveal={isSelected && item !== "social"}
                            onPress={() => select(item)}
                        />
                    )
                })}
                {isSocial && <NetworkChips filter={filter} gap={GAP} onSelect={select} />}
            </ScrollViewContent>
        </ScrollView>
    )
}

export default FilterChips
