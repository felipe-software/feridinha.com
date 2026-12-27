import { useWindowSize } from "@/hooks/useWindowSize"
import { WAVE } from "@/onboarding/introWave"

const SEND_SHARE = 0.49

export const useIntroSheet = () => {
    const { width, height } = useWindowSize()
    const unit = width / WAVE.width
    const top = height * SEND_SHARE
    return { unit, top, lift: height - top + (WAVE.above - WAVE.hidden) * unit }
}
