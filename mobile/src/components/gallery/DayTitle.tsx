import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"

const DayTitle = ({ label }: { label: string }) => (
    <View layout={{ paddingTop: 18, paddingHorizontal: 16, paddingBottom: 10 }}>
        <StyledText role="header" text={label} weight={700} fontSize={15} maxScale={1.3} />
    </View>
)

export default DayTitle
