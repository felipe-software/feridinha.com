import type { VideoPlayer } from "expo-video"
import { memo, useState } from "react"
import { Pressable, View } from "react-native"
import Animated from "react-native-reanimated"
import PhotoFile from "@/components/photo/PhotoFile"
import PhotoImage from "@/components/photo/PhotoImage"
import PhotoPreview from "@/components/photo/PhotoPreview"
import PhotoVideo from "@/components/photo/PhotoVideo"
import { getMediaKind } from "@/history/mediaKind"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"
import { hasMediaRatio, useMediaRatio } from "@/photo/mediaRatios"
import { getFullFrame, getPhotoFrame, getTurnedRatio, type Screen } from "@/photo/photoFrame"

type Status = "loading" | "shown" | "failed"

type Props = {
    upload: Upload
    screen: Screen
    player?: VideoPlayer
    quarters: number
    isCurrent: boolean
    isFramed: boolean
    isAnimated: boolean
    onTurn: (name: string, quarters: number) => void
    onZoomedChange: (name: string, isZoomed: boolean) => void
    onTap: () => void
}

const PhotoPage = ({
    upload,
    screen,
    player,
    quarters,
    isCurrent,
    isFramed,
    isAnimated,
    onTurn,
    onZoomedChange,
    onTap,
}: Props) => {
    const { name, mimeType } = upload
    const kind = getMediaKind(mimeType)
    const ratio = useMediaRatio(name)
    const [status, setStatus] = useState<Status>("loading")
    const isDisplayed = status === "shown"
    const isVideo = kind === "video"
    const hasMedia = kind !== "file" && status !== "failed"

    const turnedRatio = getTurnedRatio(ratio, quarters)
    const full = getFullFrame(turnedRatio, screen)
    const framed = getPhotoFrame(turnedRatio, screen, kind, isFramed && hasMedia)
    const mediaFrame = getFullFrame(ratio, screen)
    const videoFrame = hasMediaRatio(name) ? mediaFrame : { ...screen, x: 0, y: 0 }
    const scale = framed.width / full.width
    const translateY = framed.y + framed.height / 2 - screen.height / 2

    return (
        <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={`${messages[kind]} ${name}`}
            style={{ width: screen.width, height: screen.height }}
        >
            <Pressable onPress={onTap} className="absolute inset-0" />
            <Animated.View
                pointerEvents="box-none"
                className="absolute inset-0"
                style={{
                    transform: [{ translateY }, { scale }],
                    transition: isAnimated ? "transform 250ms ease-out" : undefined,
                }}
            >
                {hasMedia && (
                    <PhotoPreview upload={upload} frame={mediaFrame} isShown={isVideo || !isDisplayed} />
                )}
                {hasMedia && kind === "image" && (
                    <PhotoImage
                        name={name}
                        isCurrent={isCurrent}
                        isDisplayed={isDisplayed}
                        onDisplay={() => setStatus("shown")}
                        onError={() => setStatus("failed")}
                        onTap={onTap}
                        onTurn={(next) => onTurn(name, next)}
                        onZoomedChange={(isZoomed) => onZoomedChange(name, isZoomed)}
                    />
                )}
                {isVideo && player && <PhotoVideo player={player} frame={videoFrame} />}
                {!hasMedia && <PhotoFile name={name} />}
            </Animated.View>
        </View>
    )
}

export default memo(PhotoPage)
