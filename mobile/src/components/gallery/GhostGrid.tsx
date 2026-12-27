import { View } from "react-native"

const CELLS = Array.from({ length: 15 }, (_, i) => i)

const GhostGrid = () => (
    <View pointerEvents="none" className="absolute inset-x-0 top-0">
        <View className="flex-row flex-wrap">
            {CELLS.map((cell) => (
                <View key={cell} className="aspect-square w-1/3 p-px">
                    <View className="flex-1 bg-base" />
                </View>
            ))}
        </View>
        <View className="absolute inset-0 bg-linear-to-t from-base-dark to-base-dark/0" />
    </View>
)

export default GhostGrid
