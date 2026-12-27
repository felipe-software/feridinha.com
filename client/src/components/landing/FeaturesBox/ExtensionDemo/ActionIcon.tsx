import type { ActionIconShape } from "@/components/landing/FeaturesBox/ExtensionDemo/actionIcons"

const OUTLINE = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
} as const

const ActionIcon = ({ icon: { size, path, isOutline } }: { icon: ActionIconShape }) => (
    <svg viewBox={`0 0 ${size} ${size}`} fill="currentColor" {...(isOutline && OUTLINE)}>
        <path fillRule="evenodd" d={path} />
    </svg>
)

export default ActionIcon
