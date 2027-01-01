import { Touchable } from "app-controls"
import PixelArt from "@/components/ui/PixelArt"
import type { Achievement } from "@/history/types"
import { messages } from "@/i18n"
import { colors } from "@/theme/colors"

type Props = { achievement: Achievement; size: number; onPress: () => void }

const AchievementTile = ({ achievement: { name, image, isUnlocked }, size, onPress }: Props) => (
    <Touchable
        role="button"
        label={isUnlocked ? name : messages.lockedAchievement}
        ripple={colors.ripple}
        onPress={onPress}
    >
        <PixelArt uri={image} size={size} />
    </Touchable>
)

export default AchievementTile
