import { View } from "nitro-ui-renderer"
import Logo from "@/components/ui/Logo"

const HomeHeader = () => (
    <View layout={{ height: 52, justifyContent: "center", paddingHorizontal: 16 }}>
        <Logo size={32} />
    </View>
)

export default HomeHeader
