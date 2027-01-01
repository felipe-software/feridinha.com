import { View } from "nitro-ui-renderer"
import AchievementTile from "@/components/account/AchievementTile"
import { CARD_SIDE } from "@/components/account/MenuCard"
import type { Achievement } from "@/history/types"
import { usePixelArtSize } from "@/hooks/usePixelArtSize"
import { useWindowSize } from "@/hooks/useWindowSize"

const LARGEST_SIZE = 52
const SMALLEST_GAP = 8
const SIDE = 16

type Props = { achievements: Achievement[]; onOpen: (achievement: Achievement) => void }

const AchievementGrid = ({ achievements, onOpen }: Props) => {
    const { width } = useWindowSize()
    const space = width - (SIDE + CARD_SIDE) * 2
    const size = usePixelArtSize(LARGEST_SIZE)
    const columns = Math.floor((space + SMALLEST_GAP) / (size + SMALLEST_GAP))
    const gap = Math.floor(((space - size * columns) / (columns - 1)) * 10) / 10

    return (
        <View
            layout={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap,
                paddingHorizontal: CARD_SIDE,
                paddingBottom: CARD_SIDE,
            }}
        >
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
