import { View } from "nitro-ui-renderer"
import ButtonLabel from "@/components/onboarding/ButtonLabel"
import { useMotion } from "@/hooks/useMotion"
import { colors } from "@/theme/colors"
import { EASE } from "@/theme/motion"

const ENTER = { duration: 320, delay: 140, curve: EASE.out }
const LEAVE = { duration: 160, curve: EASE.inOut }

type Props = { text: string; isShown: boolean; hiddenY: number }

const SwapLabel = ({ text, isShown, hiddenY }: Props) => {
    const target = isShown ? { opacity: 1, y: 0 } : { opacity: 0, y: hiddenY }
    const view = useMotion(target, isShown ? ENTER : LEAVE)
    return (
        <View ref={view} layout={{ position: "absolute" }}>
            <ButtonLabel text={text} color={colors.baseDark} />
        </View>
    )
}

export default SwapLabel
