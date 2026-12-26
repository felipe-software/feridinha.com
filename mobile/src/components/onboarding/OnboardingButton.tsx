import { Pressable, Text } from "react-native"
import { colors } from "@/theme"

type Props = { label: string; onPress: () => void }

const OnboardingButton = ({ label, onPress }: Props) => (
    <Pressable
        accessibilityRole="button"
        android_ripple={{ color: colors.listTile, foreground: true }}
        onPress={onPress}
        className="h-14.5 items-center justify-center overflow-hidden rounded-full bg-foreground px-6"
    >
        <Text maxFontSizeMultiplier={1.3} className="font-sans text-[17px] font-bold text-base-dark">
            {label}
        </Text>
    </Pressable>
)

export default OnboardingButton
