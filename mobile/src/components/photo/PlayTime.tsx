import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import { formatDuration } from "@/history/formatDuration"

type Props = { time: number; isEnd?: boolean }

const PlayTime = ({ time, isEnd }: Props) => (
    <View layout={{ width: 44, alignItems: isEnd ? "flex-end" : "flex-start" }}>
        <StyledText text={formatDuration(time)} weight={700} fontSize={12} lineHeight={16} maxScale={1} lines={1} />
    </View>
)

export default PlayTime
