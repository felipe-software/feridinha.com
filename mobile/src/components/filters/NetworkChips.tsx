import { View } from "nitro-ui-renderer"
import FilterChip from "@/components/filters/FilterChip"
import { NETWORK_ITEMS } from "@/components/filters/filterItems"
import { NETWORKS, type Filter } from "@/history/filters"
import { useMotion } from "@/hooks/useMotion"
import { EASE } from "@/theme/motion"

const OPENING = { duration: 220, curve: EASE.out }
const START = { opacity: 0, x: -14 }

type Props = { filter: Filter; gap: number; onToggle: (filter: Filter) => void }

const NetworkChips = ({ filter, gap, onToggle }: Props) => {
    const row = useMotion({ opacity: 1, x: 0 }, OPENING, { start: START })
    const isLast = (network: Filter) => network === NETWORKS.at(-1)

    return (
        <View ref={row} layout={{ flexDirection: "row", gap }}>
            {NETWORK_ITEMS.map(({ filter: network, label, icon }) => (
                <FilterChip
                    key={network}
                    isIconOnly
                    icon={icon}
                    label={label}
                    isSelected={filter === network}
                    shouldReveal={filter === network || (filter === "social" && isLast(network))}
                    onPress={() => onToggle(network)}
                />
            ))}
        </View>
    )
}

export default NetworkChips
