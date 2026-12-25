import { Button } from "@/components/Button"
import { originIcons } from "@/components/dashboard/originIcons"
import { Dropdown } from "@/components/Dropdown"
import { UploadOrigin } from "@/hooks/useUserDataStore"
import { useTranslations } from "next-intl"
import { LuFiles, LuFilter, LuLink } from "react-icons/lu"
import { hideAll, Instance } from "tippy.js"

export type UploadFilter = "ALL" | "IMPORTED" | UploadOrigin

const filterIcons = { ALL: LuFiles, IMPORTED: LuLink, ...originIcons }
const filters = Object.keys(filterIcons) as UploadFilter[]

const focusFirstOption = ({ popper }: Instance) => {
    popper.querySelector("button")?.focus({ preventScroll: true })
}

const returnFocusToTrigger = ({ popper, reference }: Instance) => {
    if (popper.contains(document.activeElement)) (reference as HTMLElement).focus({ preventScroll: true })
}

export const UploadsFilterDropdown = ({
    filter,
    onFilterChange,
}: {
    filter: UploadFilter
    onFilterChange: (filter: UploadFilter) => void
}) => {
    const t = useTranslations("Dashboard")
    const isFiltering = filter !== "ALL"

    const items = filters.map((key) => {
        const Icon = filterIcons[key]
        return (
            <Button
                key={key}
                size="slim"
                variant={key === filter ? "purple" : "deselect"}
                icon={<Icon />}
                aria-pressed={key === filter}
                onClick={() => {
                    onFilterChange(key)
                    hideAll()
                }}
            >
                {t(`uploadFilters.${key}`)}
            </Button>
        )
    })

    return (
        <Dropdown
            items={items}
            tippyProps={{ onShown: focusFirstOption, onHide: returnFocusToTrigger }}
        >
            <Button size="slim" variant={isFiltering ? "purple" : "grey"} icon={<LuFilter />}>
                {isFiltering ? `${t("filters")}: ${t(`uploadFilters.${filter}`)}` : t("filters")}
            </Button>
        </Dropdown>
    )
}
