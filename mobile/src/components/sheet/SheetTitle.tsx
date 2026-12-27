import { StyledText } from "app-controls"

const SheetTitle = ({ text }: { text: string }) => (
    <StyledText role="header" text={text} weight={700} fontSize={28} lineHeight={34} maxScale={1.3} />
)

export default SheetTitle
