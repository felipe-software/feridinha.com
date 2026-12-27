import { StyledText } from "app-controls"
import { TITLE_TRACKING, TITLE_WEIGHT, type TitleLine as Line } from "@/onboarding/fitTitle"

const LINE_BOX = 1.24
const LINE_OVERLAP = -0.13
const CLIP_ROOM = -24

type Props = Line & { isCentered?: boolean }

const TitleLine = ({ text, size, isCentered = false }: Props) => (
    <StyledText
        role="hidden"
        text={text}
        weight={TITLE_WEIGHT}
        fontSize={size}
        lineHeight={size * LINE_BOX}
        tracking={size * TITLE_TRACKING}
        maxScale={1}
        lines={1}
        ellipsis="none"
        layout={{ marginRight: isCentered ? 0 : CLIP_ROOM, marginVertical: size * LINE_OVERLAP }}
    />
)

export default TitleLine
