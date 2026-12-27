import { Pressable, Text, View } from "react-native"
import UploadThumb from "@/components/gallery/UploadThumb"
import type { Album } from "@/history/types"
import { messages } from "@/i18n"

const MAX_FONT_SCALE = 1.2
const PHOTO_PLACES = ["top-2.5 left-2 -rotate-4", "top-2.5 right-2 rotate-5", "top-0.5 left-[28%]"]

type Props = { album: Album; onPress: () => void }

const AlbumFolder = ({ album: { name, uploads }, onPress }: Props) => {
    const title = name || messages.untitledAlbum
    const covers = uploads.slice(0, PHOTO_PLACES.length)
    const places = PHOTO_PLACES.slice(-covers.length)
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${title}, ${uploads.length}`}
            onPress={onPress}
            className="h-29.5 w-31 active:opacity-70"
        >
            <View className="absolute top-2.5 left-0 h-5 w-14 rounded-t-lg bg-folder" />
            <View className="absolute inset-x-0 top-4.5 bottom-0 rounded-xl bg-folder" />
            {covers.toReversed().map((upload, i) => (
                <View
                    key={upload.name}
                    className={`absolute h-16.5 w-[44%] overflow-hidden rounded-md bg-base ${places[i]}`}
                >
                    <UploadThumb upload={upload} />
                </View>
            ))}
            <View className="absolute inset-x-0 bottom-0 h-13 justify-center rounded-xl bg-surface px-2.5">
                <Text
                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                    numberOfLines={1}
                    className="font-sans text-[13px] font-semibold text-foreground"
                >
                    {title}
                </Text>
                <Text
                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                    className="font-sans text-xs font-semibold text-list-muted"
                >
                    {uploads.length}
                </Text>
            </View>
        </Pressable>
    )
}

export default AlbumFolder
