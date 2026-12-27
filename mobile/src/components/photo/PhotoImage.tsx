import Animated from "react-native-reanimated"
import { PREVIEW_FADE } from "@/components/photo/PhotoPreview"
import { getUploadSource } from "@/history/localFiles"
import ZoomImage from "@/native/ZoomImage"
import { keepMediaRatio } from "@/photo/mediaRatios"

type Props = {
    name: string
    isCurrent: boolean
    isDisplayed: boolean
    onDisplay: () => void
    onError: () => void
    onTap: () => void
    onTurn: (quarters: number) => void
    onZoomedChange: (isZoomed: boolean) => void
}

const PhotoImage = ({
    name,
    isCurrent,
    isDisplayed,
    onDisplay,
    onError,
    onTap,
    onTurn,
    onZoomedChange,
}: Props) => (
    <Animated.View
        className="absolute inset-0"
        style={{ opacity: isDisplayed ? 1 : 0, transition: `opacity ${PREVIEW_FADE}ms ease-out` }}
    >
        <ZoomImage
            uri={getUploadSource(name)}
            isCurrent={isCurrent}
            onDisplay={({ nativeEvent }) => {
                keepMediaRatio(name, nativeEvent)
                onDisplay()
            }}
            onFail={onError}
            onTap={onTap}
            onTurn={({ nativeEvent }) => onTurn(nativeEvent.quarters)}
            onZoomedChange={({ nativeEvent }) => onZoomedChange(nativeEvent.isZoomed)}
            className="absolute inset-0"
        />
    </Animated.View>
)

export default PhotoImage
