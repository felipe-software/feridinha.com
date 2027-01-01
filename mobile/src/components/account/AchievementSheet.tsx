import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import ContentSheet from "@/components/sheet/ContentSheet"
import SheetTitle from "@/components/sheet/SheetTitle"
import PixelArt from "@/components/ui/PixelArt"
import type { Achievement } from "@/history/types"
import { messages } from "@/i18n"

const ART_SIZE = 128

type Props = { achievement: Achievement; onClosed: () => void }

const AchievementSheet = ({ achievement: { name, description, image, isUnlocked }, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {() => (
            <>
                <PixelArt uri={image} size={ART_SIZE} />
                <View layout={{ gap: 8 }}>
                    <SheetTitle text={isUnlocked ? name : messages.lockedAchievement} />
                    {description && <StyledText text={description} fontSize={15} lineHeight={22} maxScale={1.3} />}
                </View>
            </>
        )}
    </ContentSheet>
)

export default AchievementSheet
