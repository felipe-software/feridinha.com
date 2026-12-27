import type { ReactNode } from "react"
import { Text, View } from "react-native"
import GhostGrid from "@/components/gallery/GhostGrid"

type Props = { title: string; bottomSpace: number; children?: ReactNode }

const HomeMessage = ({ title, bottomSpace, children }: Props) => (
    <View className="flex-1 justify-end gap-7 overflow-hidden px-4" style={{ paddingBottom: bottomSpace }}>
        <GhostGrid />
        <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={1.2}
            className="font-sans text-[44px] leading-11 font-extrabold tracking-[-2px] text-foreground"
        >
            {title}
        </Text>
        {children}
    </View>
)

export default HomeMessage
