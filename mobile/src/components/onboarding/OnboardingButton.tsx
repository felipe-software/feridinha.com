import { Loader, Touchable } from "app-controls"
import type { ReactNode } from "react"
import ButtonLabel from "@/components/onboarding/ButtonLabel"
import { BUTTON_HEIGHT } from "@/onboarding/layout"
import { colors } from "@/theme/colors"

const LOADER_SIZE = 22
const TONES = {
    light: { background: colors.foreground, label: colors.baseDark },
    purple: { background: colors.purple, label: colors.foreground },
    quiet: { background: colors.surface, label: colors.foreground },
}

type Props = {
    label: string
    tone?: keyof typeof TONES
    isPending?: boolean
    onPress: () => void
    children?: ReactNode
}

const OnboardingButton = ({ label, tone = "light", isPending = false, onPress, children }: Props) => (
    <Touchable
        role="button"
        label={label}
        isDisabled={isPending}
        ripple={colors.listTile}
        onPress={onPress}
        layout={{ height: BUTTON_HEIGHT, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}
        style={{ background: TONES[tone].background, cornerRadius: BUTTON_HEIGHT / 2 }}
    >
        {isPending ? (
            <Loader color={TONES[tone].label} layout={{ width: LOADER_SIZE, height: LOADER_SIZE }} />
        ) : (
            children ?? <ButtonLabel text={label} color={TONES[tone].label} />
        )}
    </Touchable>
)

export default OnboardingButton
