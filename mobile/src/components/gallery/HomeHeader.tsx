import { View } from "react-native"
import FeridinhaIcon from "@/components/FeridinhaIcon"
import HomeMenu from "@/components/gallery/HomeMenu"

const HomeHeader = () => (
    <View className="h-13 flex-row items-center justify-between pr-1 pl-4">
        <FeridinhaIcon size={32} />
        <HomeMenu />
    </View>
)

export default HomeHeader
