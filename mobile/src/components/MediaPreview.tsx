import { useCallback, useEffect, useState } from "react"
import { View } from "react-native"
import ImagePreview from "@/components/ImagePreview"
import VideoPreview from "@/components/VideoPreview"
import type { SavedFile } from "@/import/useSavedFile"

const READY_TIMEOUT = 1500
const SHADE_ROOM = 48

type Props = {
    file: SavedFile
    height: number
    sheetHeight: number
    footerHeight: number
    onReady: (ratio?: number) => void
}

const MediaPreview = ({ file, height, sheetHeight, footerHeight, onReady }: Props) => {
    const [isLoaded, setIsLoaded] = useState(false)
    const Preview = file.mimeType.startsWith("video/") ? VideoPreview : ImagePreview

    const finishLoading = useCallback(
        (ratio?: number) => {
            setIsLoaded(true)
            onReady(ratio)
        },
        [onReady],
    )

    useEffect(() => {
        if (isLoaded) return
        const timeout = setTimeout(onReady, READY_TIMEOUT)
        return () => clearTimeout(timeout)
    }, [isLoaded, onReady])

    return (
        <View pointerEvents="none" className="absolute inset-0 bg-base">
            <View style={{ height }}>
                <Preview uri={file.uri} onReady={finishLoading} />
                {height < sheetHeight && (
                    <View className="absolute inset-x-0 bottom-0 h-18 bg-linear-to-t from-base to-base/0" />
                )}
            </View>
            <View
                className="absolute inset-x-0 bg-linear-to-t from-base-dark/90 to-base-dark/0"
                style={{ top: sheetHeight - footerHeight - SHADE_ROOM, height: footerHeight + SHADE_ROOM }}
            />
        </View>
    )
}

export default MediaPreview
