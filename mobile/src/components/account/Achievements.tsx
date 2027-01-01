import { View } from "nitro-ui-renderer"
import { useState } from "react"
import AchievementGrid from "@/components/account/AchievementGrid"
import AchievementsHeader from "@/components/account/AchievementsHeader"
import type { Achievement } from "@/history/types"
import { colors } from "@/theme/colors"

type Props = { achievements: Achievement[]; onOpen: (achievement: Achievement) => void }

const Achievements = ({ achievements, onOpen }: Props) => {
    const [isShowingLocked, setIsShowingLocked] = useState(false)
    const unlocked = achievements.filter(({ isUnlocked }) => isUnlocked)
    const locked = achievements.filter(({ isUnlocked }) => !isUnlocked)
    const shown = isShowingLocked ? [...unlocked, ...locked] : unlocked

    return (
        <View layout={{ overflow: "hidden" }} style={{ background: colors.surface, cornerRadius: 18 }}>
            <AchievementsHeader
                lockedCount={locked.length}
                isOpen={isShowingLocked}
                onPress={() => setIsShowingLocked(!isShowingLocked)}
            />
            {!!shown.length && <AchievementGrid achievements={shown} onOpen={onOpen} />}
        </View>
    )
}

export default Achievements
