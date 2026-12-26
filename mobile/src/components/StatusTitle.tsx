import { Text, View } from "react-native"

const MAX_FONT_SCALE = 1.3

type Props = { title: string; progress?: number; isLong?: boolean }

const StatusTitle = ({ title, progress, isLong }: Props) => {
    const isLoading = progress !== undefined
    const size = isLong ? "text-xl leading-6.5" : "text-[28px] leading-8.5"
    return (
        <View className="self-start">
            <Text
                accessibilityLiveRegion="polite"
                maxFontSizeMultiplier={MAX_FONT_SCALE}
                className={`font-bold text-foreground ${size} ${isLoading ? "opacity-45" : ""}`}
            >
                {title}
            </Text>
            {isLoading && (
                <View
                    importantForAccessibility="no-hide-descendants"
                    className="absolute inset-y-0 left-0 overflow-hidden"
                    style={{ width: `${Math.min(1, progress) * 100}%` }}
                >
                    <Text
                        ellipsizeMode="clip"
                        maxFontSizeMultiplier={MAX_FONT_SCALE}
                        numberOfLines={1}
                        className={`w-100 font-bold text-foreground ${size}`}
                    >
                        {title}
                    </Text>
                </View>
            )}
        </View>
    )
}

export default StatusTitle
