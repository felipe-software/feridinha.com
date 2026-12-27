import { StyledText } from "app-controls"

const ButtonLabel = ({ text, color }: { text: string; color: string }) => (
    <StyledText role="hidden" text={text} color={color} weight={700} fontSize={17} maxScale={1.3} lines={1} />
)

export default ButtonLabel
