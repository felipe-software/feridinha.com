import { View } from "nitro-ui-renderer"
import GlyphButton from "@/components/ui/GlyphButton"
import Logo from "@/components/ui/Logo"
import { messages } from "@/i18n"
import moreIcon from "@/icons/more.svg"

const HomeHeader = ({ onOpenMenu }: { onOpenMenu: () => void }) => (
    <View
        layout={{
            height: 52,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingRight: 4,
            paddingLeft: 16,
        }}
    >
        <Logo size={32} />
        <GlyphButton icon={moreIcon} label={messages.more} onPress={onOpenMenu} />
    </View>
)

export default HomeHeader
