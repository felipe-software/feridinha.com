import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"

const LONG_SIZE = { fontSize: 20, lineHeight: 26 }
const SIZE = { fontSize: 28, lineHeight: 34 }

type Props = { title: string; progress?: number; isLong?: boolean }

const StatusTitle = ({ title, progress, isLong }: Props) => {
    const isLoading = progress !== undefined
    const text = { text: title, family: "system", weight: 700, maxScale: 1.3, ...(isLong ? LONG_SIZE : SIZE) } as const
    return (
        <View layout={{ alignSelf: "flex-start" }}>
            <StyledText {...text} isLive style={{ opacity: isLoading ? 0.45 : 1 }} />
            {isLoading && (
                <View
                    layout={{
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        left: 0,
                        width: `${Math.min(1, progress) * 100}%`,
                        overflow: "hidden",
                    }}
                >
                    <StyledText {...text} role="hidden" lines={1} ellipsis="none" layout={{ width: 400 }} />
                </View>
            )}
        </View>
    )
}

export default StatusTitle
