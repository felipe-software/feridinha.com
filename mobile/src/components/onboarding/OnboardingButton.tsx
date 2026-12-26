import { Pressable, Text } from "react-native"
import { colors } from "@/theme"

const TONES = {
    light: { button: "bg-foreground", label: "text-base-dark" },
    purple: { button: "bg-purple", label: "text-foreground" },
    quiet: { button: "bg-surface", label: "text-foreground" },
}

type Props = { label: string; tone?: keyof typeof TONES; onPress: () => void }

const OnboardingButton = ({ label, tone = "light", onPress }: Props) => (
    <Pressable
        accessibilityRole="button"
        android_ripple={{ color: colors.listTile, foreground: true }}
        onPress={onPress}
        className={`h-14.5 items-center justify-center overflow-hidden rounded-full px-6 ${TONES[tone].button}`}
    >
        <Text maxFontSizeMultiplier={1.3} className={`font-sans text-[17px] font-bold ${TONES[tone].label}`}>
            {label}
        </Text>
    </Pressable>
)

export default OnboardingButton
