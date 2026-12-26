import { useCallback, useEffect, useState } from "react"
import { StyleSheet, View } from "react-native"
import ImagePreview from "@/components/ImagePreview"
import VideoPreview from "@/components/VideoPreview"
import type { SavedFile } from "@/import/useImport"
import { colors } from "@/theme"

const READY_TIMEOUT = 1500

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
        <View pointerEvents="none" style={styles.preview}>
            <View style={{ height }}>
                <Preview uri={file.uri} onReady={finishLoading} />
                {height < sheetHeight && <View style={styles.fade} />}
            </View>
            <View style={[styles.shade, { top: sheetHeight - footerHeight - 48, height: footerHeight + 48 }]} />
        </View>
    )
}

const styles = StyleSheet.create({
    preview: { ...StyleSheet.absoluteFill, backgroundColor: colors.base },
    fade: {
        position: "absolute",
        right: 0,
        bottom: 0,
        left: 0,
        height: 72,
        backgroundImage: `linear-gradient(to top, ${colors.base}, ${colors.base}00)`,
    },
    shade: {
        position: "absolute",
        right: 0,
        left: 0,
        backgroundImage: `linear-gradient(to top, ${colors.baseDark}e6, ${colors.baseDark}00)`,
    },
})

export default MediaPreview
