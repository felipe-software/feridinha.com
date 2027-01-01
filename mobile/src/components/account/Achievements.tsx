import { View } from "nitro-ui-renderer"
import { useState } from "react"
import AchievementGrid from "@/components/account/AchievementGrid"
import LockedToggle from "@/components/account/LockedToggle"
import SectionTitle from "@/components/ui/SectionTitle"
import type { Achievement } from "@/history/types"
import { messages } from "@/i18n"

type Props = { achievements: Achievement[]; onOpen: (achievement: Achievement) => void }

const Achievements = ({ achievements, onOpen }: Props) => {
    const [isShowingLocked, setIsShowingLocked] = useState(false)
    const unlocked = achievements.filter(({ isUnlocked }) => isUnlocked)
    const locked = achievements.filter(({ isUnlocked }) => !isUnlocked)

    return (
        <View layout={{ gap: 12 }}>
            <SectionTitle title={messages.achievements} />
            {!!unlocked.length && <AchievementGrid achievements={unlocked} onOpen={onOpen} />}
            {!!locked.length && (
                <LockedToggle
                    count={locked.length}
                    isOpen={isShowingLocked}
                    onPress={() => setIsShowingLocked(!isShowingLocked)}
                />
            )}
            {isShowingLocked && <AchievementGrid achievements={locked} onOpen={onOpen} />}
        </View>
    )
}

export default Achievements
