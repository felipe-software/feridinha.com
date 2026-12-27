import { Text, View } from "react-native"
import ContentSheet from "@/components/ContentSheet"
import { getDayKey, getDayLabel } from "@/history/dayLabel"
import { useHistory } from "@/history/store"
import type { Upload } from "@/history/types"
import { languageTag, messages } from "@/i18n"

const BYTES_PER_KB = 1024
const BYTES_PER_MB = 1024 * BYTES_PER_KB
const MAX_FONT_SCALE = 1.3

const formatSize = (size: number) => {
    if (size < BYTES_PER_MB) return `${Math.ceil(size / BYTES_PER_KB).toLocaleString(languageTag)} KB`
    const megabytes = size / BYTES_PER_MB
    return `${megabytes.toLocaleString(languageTag, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`
}

const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString(languageTag, { hour: "2-digit", minute: "2-digit" })

type Props = { upload: Upload; onClosed: () => void }

const DetailsSheet = ({ upload: { name, size, createdAt, albumId }, onClosed }: Props) => {
    const { history } = useHistory()
    const album = history?.albums.find(({ id }) => id === albumId)
    const albumName = album ? album.name || messages.untitledAlbum : messages.noAlbum
    const rows = [
        { label: messages.date, value: `${getDayLabel(getDayKey(createdAt))}, ${formatTime(createdAt)}` },
        { label: messages.album, value: albumName },
        { label: messages.size, value: formatSize(size) },
        { label: messages.name, value: name },
    ]

    return (
        <ContentSheet onClosed={onClosed}>
            {() => (
                <>
                    <Text
                        accessibilityRole="header"
                        maxFontSizeMultiplier={MAX_FONT_SCALE}
                        className="font-sans text-[28px] leading-8.5 font-bold text-foreground"
                    >
                        {messages.details}
                    </Text>
                    <View className="gap-5">
                        {rows.map(({ label, value }) => (
                            <View key={label} accessible className="flex-row justify-between gap-4">
                                <Text
                                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                                    className="font-sans text-base font-semibold text-list-muted"
                                >
                                    {label}
                                </Text>
                                <Text
                                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                                    numberOfLines={1}
                                    ellipsizeMode="middle"
                                    className="shrink font-sans text-base font-semibold text-foreground"
                                >
                                    {value}
                                </Text>
                            </View>
                        ))}
                    </View>
                </>
            )}
        </ContentSheet>
    )
}

export default DetailsSheet
