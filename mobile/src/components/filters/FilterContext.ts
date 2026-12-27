import type { ViewRef } from "nitro-ui-renderer"
import { createContext, type RefObject } from "react"
import type { Filter } from "@/history/filters"

type FilterState = {
    filter: Filter
    row: RefObject<ViewRef | null>
    onChange: (filter: Filter) => void
}

export const FilterContext = createContext<FilterState | undefined>(undefined)
