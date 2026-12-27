import ActionIcon from "@/components/landing/FeaturesBox/ExtensionDemo/ActionIcon"
import type { Network } from "@/components/landing/FeaturesBox/ExtensionDemo/networks"

const PostActions = ({ actions }: { actions: Network["actions"] }) => (
    <div className="group">
        {actions.map(({ icons: [icon, endIcon], count }, index) => (
            <span className="action" key={index}>
                <ActionIcon icon={icon} />
                {count}
                {endIcon && <ActionIcon icon={endIcon} />}
            </span>
        ))}
    </div>
)

export default PostActions
