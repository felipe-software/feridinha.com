import { View } from "react-native"
import Glyph from "@/components/Glyph"
import ShareTarget from "@/components/onboarding/ShareTarget"
import { glyphs, type GlyphShape } from "@/icons/glyphs"
import { colors } from "@/theme"

const PersonTarget = ({ app }: { app: GlyphShape }) => (
    <ShareTarget tileClassName="rounded-full bg-list-tile">
        <Glyph shape={glyphs.person} size={24} color={colors.listMuted} />
        <View className="absolute -right-1 -bottom-1 size-6.5 items-center justify-center rounded-full border-2 border-list bg-list-glyph">
            <Glyph shape={app} size={12} color={colors.list} />
        </View>
    </ShareTarget>
)

export default PersonTarget
