import { Text } from "react-native"
import { TITLE_TRACKING } from "@/onboarding/fitTitle"

const LINE_BOX = 1.24
const LINE_OVERLAP = -0.13
const CLIP_ROOM = -24

const TitleLine = ({ text, size }: { text: string; size: number }) => (
    <Text
        allowFontScaling={false}
        ellipsizeMode="clip"
        numberOfLines={1}
        className="font-sans font-extrabold text-foreground"
        style={{
            marginRight: CLIP_ROOM,
            marginVertical: size * LINE_OVERLAP,
            fontSize: size,
            lineHeight: size * LINE_BOX,
            letterSpacing: size * TITLE_TRACKING,
        }}
    >
        {text}
    </Text>
)

export default TitleLine
