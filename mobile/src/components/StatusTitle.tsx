import { StyleSheet, Text, View } from "react-native"
import { colors } from "@/theme"

const MAX_FONT_SCALE = 1.3

type Props = { title: string; progress?: number; isLong?: boolean }

const StatusTitle = ({ title, progress, isLong }: Props) => {
    const isLoading = progress !== undefined
    return (
        <View style={styles.box}>
            <Text
                accessibilityLiveRegion="polite"
                maxFontSizeMultiplier={MAX_FONT_SCALE}
                style={[styles.title, isLong && styles.longTitle, isLoading && styles.pending]}
            >
                {title}
            </Text>
            {isLoading && (
                <View
                    importantForAccessibility="no-hide-descendants"
                    style={[styles.progress, { width: `${Math.min(1, progress) * 100}%` }]}
                >
                    <Text
                        ellipsizeMode="clip"
                        maxFontSizeMultiplier={MAX_FONT_SCALE}
                        numberOfLines={1}
                        style={[styles.title, styles.filledTitle]}
                    >
                        {title}
                    </Text>
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    box: { alignSelf: "flex-start" },
    title: { color: colors.foreground, fontSize: 28, lineHeight: 34, fontWeight: "700" },
    longTitle: { fontSize: 20, lineHeight: 26 },
    pending: { opacity: 0.45 },
    progress: { position: "absolute", top: 0, bottom: 0, left: 0, overflow: "hidden" },
    filledTitle: { width: 400 },
})

export default StatusTitle
