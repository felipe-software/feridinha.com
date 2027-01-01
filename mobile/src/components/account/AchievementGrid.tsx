import { View } from "nitro-ui-renderer"
import AchievementTile from "@/components/account/AchievementTile"
import type { Achievement } from "@/history/types"
import { usePixelArtSize } from "@/hooks/usePixelArtSize"
import { useWindowSize } from "@/hooks/useWindowSize"

const COLUMNS = 4
const SMALLEST_GAP = 8
const SIDE = 16

type Props = { achievements: Achievement[]; onOpen: (achievement: Achievement) => void }

const AchievementGrid = ({ achievements, onOpen }: Props) => {
    const { width } = useWindowSize()
    const space = width - SIDE * 2
    const size = usePixelArtSize((space - SMALLEST_GAP * (COLUMNS - 1)) / COLUMNS)
    const gap = Math.floor(((space - size * COLUMNS) / (COLUMNS - 1)) * 10) / 10

    return (
        <View layout={{ flexDirection: "row", flexWrap: "wrap", gap }}>
            {achievements.map((achievement) => (
                <AchievementTile
                    key={achievement.id}
                    achievement={achievement}
                    size={size}
                    onPress={() => onOpen(achievement)}
                />
            ))}
        </View>
    )
}

export default AchievementGrid
