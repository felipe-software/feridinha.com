import { Pressable, Text, View } from "react-native"
import Glyph from "@/components/Glyph"
import UploadThumb from "@/components/gallery/UploadThumb"
import { messages } from "@/i18n"
import { glyphs } from "@/icons/glyphs"
import { dropSending, retrySending, useSending } from "@/sending/queue"

const SendingCell = ({ id }: { id: string }) => {
    const sending = useSending(id)
    if (!sending) return <View className="absolute inset-0 bg-base" />

    const { mimeType, progress, error } = sending
    const percent = Math.round(Math.min(1, progress) * 100)
    const act = () => (error?.canRetry ? retrySending(id) : dropSending(id))

    return (
        <Pressable
            accessibilityRole={error ? "button" : "progressbar"}
            accessibilityLabel={error ? `${error.message}. ${error.canRetry ? messages.retry : messages.close}` : messages.loading}
            accessibilityValue={error ? undefined : { min: 0, max: 100, now: percent }}
            disabled={!error}
            onPress={act}
            className="absolute inset-0 overflow-hidden bg-surface"
        >
            <UploadThumb upload={{ name: id, mimeType }} />
            {error ? (
                <View className="absolute inset-0 items-center justify-center gap-1 bg-base-dark/75 px-2">
                    <Glyph shape={error.canRetry ? glyphs.refresh : glyphs.close} size={24} />
                    <Text
                        maxFontSizeMultiplier={1.2}
                        numberOfLines={3}
                        className="text-center font-sans text-xs font-semibold text-foreground"
                    >
                        {error.message}
                    </Text>
                </View>
            ) : (
                <View className="absolute inset-y-0 right-0 bg-base-dark/65" style={{ left: `${percent}%` }} />
            )}
        </Pressable>
    )
}

export default SendingCell
