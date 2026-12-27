import { Picture, Video } from "app-media"
import { View } from "nitro-ui-renderer"
import { useCallback, useEffect, useState } from "react"
import DocumentPreview from "@/components/file/DocumentPreview"
import { getMediaKind } from "@/history/mediaKind"
import type { SavedFile } from "@/import/types"
import { colors, fade } from "@/theme/colors"
import { FILL } from "@/theme/layout"

const READY_TIMEOUT = 1500
const SHADE_ROOM = 48

type Props = {
    file: SavedFile
    height: number
    sheetHeight: number
    footerHeight: number
    onReady: (ratio?: number) => void
}

const MediaPreview = ({ file: { uri, name, mimeType }, height, sheetHeight, footerHeight, onReady }: Props) => {
    const [isLoaded, setIsLoaded] = useState(false)

    const kind = getMediaKind(mimeType)

    const finishLoading = useCallback(
        (ratio?: number) => {
            setIsLoaded(true)
            onReady(ratio)
        },
        [onReady],
    )

    useEffect(() => {
        if (isLoaded) return
        const timeout = setTimeout(() => onReady(), READY_TIMEOUT)
        return () => clearTimeout(timeout)
    }, [isLoaded, onReady])

    return (
        <View isUserInteractionEnabled={false} layout={FILL} style={{ background: colors.base }}>
            <View layout={{ height }}>
                {kind === "video" && <Video uri={uri} onReady={finishLoading} layout={FILL} />}
                {kind === "image" && (
                    <Picture uri={uri} onReady={finishLoading} onFail={() => finishLoading()} layout={FILL} />
                )}
                {kind === "file" && <DocumentPreview name={name} onReady={finishLoading} />}
                {height < sheetHeight && (
                    <View
                        layout={{ position: "absolute", right: 0, bottom: 0, left: 0, height: 72 }}
                        style={{ background: { type: "linear-gradient", colors: [fade(colors.base, 0), colors.base] } }}
                    />
                )}
            </View>
            {kind !== "file" && (
                <View
                    layout={{
                        position: "absolute",
                        top: sheetHeight - footerHeight - SHADE_ROOM,
                        right: 0,
                        left: 0,
                        height: footerHeight + SHADE_ROOM,
                    }}
                    style={{
                        background: {
                            type: "linear-gradient",
                            colors: [fade(colors.baseDark, 0), fade(colors.baseDark, 0.9)],
                        },
                    }}
                />
            )}
        </View>
    )
}

export default MediaPreview
