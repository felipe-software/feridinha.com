import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import { useEffect } from "react"
import Icon from "@/components/ui/Icon"
import fileIcon from "@/icons/solar/file-linear.svg"
import { FILL } from "@/theme/layout"

const RATIO = 1
const ICON_SIZE = 72
const ACTIONS_SPACE = 100

type Props = { name: string; onReady: (ratio: number) => void }

const DocumentPreview = ({ name, onReady }: Props) => {
    useEffect(() => onReady(RATIO), [onReady])
    return (
        <View
            layout={{
                ...FILL,
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                paddingHorizontal: ACTIONS_SPACE,
            }}
        >
            <Icon image={fileIcon} size={ICON_SIZE} />
            <StyledText text={name} weight={700} fontSize={16} maxScale={1.3} lines={2} isCentered />
        </View>
    )
}

export default DocumentPreview
