import { Group } from "@/components/deleteAccount/styles"
import type { IconType } from "react-icons"

interface DeletionGroupProps {
    icon: IconType
    accent: string
    title: string
    items: { icon: IconType; label: string }[]
}

const DeletionGroup = ({ icon: Icon, accent, title, items }: DeletionGroupProps) => (
    <Group $accent={accent}>
        <h2>
            <Icon size={18} aria-hidden="true" />
            {title}
        </h2>
        <ul>
            {items.map(({ icon: ItemIcon, label }) => (
                <li key={label}>
                    <ItemIcon size={16} aria-hidden="true" />
                    {label}
                </li>
            ))}
        </ul>
    </Group>
)

export default DeletionGroup
