import type { ReactNode } from "react"
import { Text, View } from "react-native"

export const TARGET_SIZE = 56

type Props = { tileClassName?: string; label?: string; children: ReactNode }

const ShareTarget = ({ tileClassName = "rounded-[20px] bg-list-tile", label, children }: Props) => (
    <View className="h-20 w-19 items-center">
        <View className={`size-14 items-center justify-center ${tileClassName}`}>{children}</View>
        {label ? (
            <Text
                allowFontScaling={false}
                numberOfLines={1}
                className="mt-1.5 font-sans text-[12.5px] leading-4 font-bold text-list-text"
            >
                {label}
            </Text>
        ) : (
            <View className="mt-2 h-1.75 w-9 rounded-full bg-list-tile" />
        )}
    </View>
)

export default ShareTarget
