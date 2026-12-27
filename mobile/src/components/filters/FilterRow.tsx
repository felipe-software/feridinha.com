import { View } from "nitro-ui-renderer"
import { useContext } from "react"
import FilterChips, { CHIPS_HEIGHT } from "@/components/filters/FilterChips"
import { FilterContext } from "@/components/filters/FilterContext"

export const FILTER_ROW_HEIGHT = CHIPS_HEIGHT + 4

const FilterRow = () => {
    const state = useContext(FilterContext)
    if (!state) return null
    return (
        <View ref={state.row} layout={{ height: FILTER_ROW_HEIGHT }}>
            <FilterChips filter={state.filter} onChange={state.onChange} />
        </View>
    )
}

export default FilterRow
