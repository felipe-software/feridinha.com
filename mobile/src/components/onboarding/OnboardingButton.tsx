import { Loader, StyledText, Touchable } from "app-controls"
import { colors } from "@/theme/colors"

const HEIGHT = 58
const LOADER_SIZE = 22
const TONES = {
    light: { background: colors.foreground, label: colors.baseDark },
    purple: { background: colors.purple, label: colors.foreground },
    quiet: { background: colors.surface, label: colors.foreground },
}

type Props = { label: string; tone?: keyof typeof TONES; isPending?: boolean; onPress: () => void }

const OnboardingButton = ({ label, tone = "light", isPending = false, onPress }: Props) => (
    <Touchable
        role="button"
        label={label}
        isDisabled={isPending}
        ripple={colors.listTile}
        onPress={onPress}
        layout={{ height: HEIGHT, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}
        style={{ background: TONES[tone].background, cornerRadius: HEIGHT / 2 }}
    >
        {isPending ? (
            <Loader color={TONES[tone].label} layout={{ width: LOADER_SIZE, height: LOADER_SIZE }} />
        ) : (
            <StyledText
                role="hidden"
                text={label}
                color={TONES[tone].label}
                weight={700}
                fontSize={17}
                maxScale={1.3}
                lines={1}
            />
        )}
    </Touchable>
)

export default OnboardingButton
