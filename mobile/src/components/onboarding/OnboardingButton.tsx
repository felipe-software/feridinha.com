import { StyledText, Touchable } from "app-controls"
import { colors } from "@/theme/colors"

const HEIGHT = 58
const TONES = {
    light: { background: colors.foreground, label: colors.baseDark },
    purple: { background: colors.purple, label: colors.foreground },
    quiet: { background: colors.surface, label: colors.foreground },
}

type Props = { label: string; tone?: keyof typeof TONES; onPress: () => void }

const OnboardingButton = ({ label, tone = "light", onPress }: Props) => (
    <Touchable
        role="button"
        label={label}
        ripple={colors.listTile}
        onPress={onPress}
        layout={{ height: HEIGHT, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}
        style={{ background: TONES[tone].background, cornerRadius: HEIGHT / 2 }}
    >
        <StyledText
            role="hidden"
            text={label}
            color={TONES[tone].label}
            weight={700}
            fontSize={17}
            maxScale={1.3}
            lines={1}
        />
    </Touchable>
)

export default OnboardingButton
