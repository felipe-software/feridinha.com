import { useFocusEffect } from "@react-navigation/native"
import { useCallback, useMemo } from "react"
import { BackHandler, Text } from "react-native"
import Animated, { FadeIn, FadeOut } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import GlyphButton from "@/components/GlyphButton"
import HistoryGrid from "@/components/gallery/HistoryGrid"
import { getAlbumItems } from "@/history/gridItems"
import type { Album } from "@/history/types"
import { messages } from "@/i18n"
import { glyphs } from "@/icons/glyphs"

const FADE_DURATION = 150

type Props = { album: Album; onClose: () => void }

const AlbumScreen = ({ album, onClose }: Props) => {
    const { top, bottom } = useSafeAreaInsets()
    const items = useMemo(() => getAlbumItems(album.uploads), [album.uploads])

    useFocusEffect(
        useCallback(() => {
            const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
                onClose()
                return true
            })
            return () => subscription.remove()
        }, [onClose]),
    )

    return (
        <Animated.View
            accessibilityViewIsModal
            entering={FadeIn.duration(FADE_DURATION)}
            exiting={FadeOut.duration(FADE_DURATION)}
            className="absolute inset-0 bg-base-dark"
            style={{ paddingTop: top }}
        >
            <Animated.View className="h-13 flex-row items-center gap-1 pr-4 pl-1">
                <GlyphButton shape={glyphs.back} label={messages.back} onPress={onClose} />
                <Text
                    accessibilityRole="header"
                    maxFontSizeMultiplier={1.3}
                    numberOfLines={1}
                    className="flex-1 font-sans text-lg font-bold text-foreground"
                >
                    {album.name || messages.untitledAlbum}
                </Text>
                <Text
                    maxFontSizeMultiplier={1.3}
                    className="font-sans text-sm font-semibold text-list-muted"
                >
                    {album.uploads.length}
                </Text>
            </Animated.View>
            <HistoryGrid items={items} bottomSpace={bottom} />
        </Animated.View>
    )
}

export default AlbumScreen
