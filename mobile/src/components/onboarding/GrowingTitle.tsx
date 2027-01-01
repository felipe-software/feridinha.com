import Entrance from "@/components/onboarding/Entrance"
import FittedTitle from "@/components/onboarding/FittedTitle"

type Props = { text: string; maxHeight: number; delay?: number; isCentered?: boolean }

const GrowingTitle = ({ delay, ...title }: Props) => (
    <Entrance delay={delay}>
        <FittedTitle {...title} />
    </Entrance>
)

export default GrowingTitle
