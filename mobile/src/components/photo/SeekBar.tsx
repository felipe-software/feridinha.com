import { useState } from "react"
import { View } from "react-native"
import { GestureDetector, usePanGesture } from "react-native-gesture-handler"
import Animated from "react-native-reanimated"
import { scheduleOnRN } from "react-native-worklets"
import { useArea } from "@/hooks/useArea"

type Props = { progress: number; onSeek: (progress: number) => void }

const SeekBar = ({ progress, onSeek }: Props) => {
    const [area, onLayout] = useArea()
    const [dragged, setDragged] = useState<number>()
    const width = area?.width ?? 1
    const shown = dragged ?? progress

    const finish = (next: number) => {
        onSeek(next)
        setDragged(undefined)
    }

    const drag = usePanGesture({
        minDistance: 0,
        onBegin: ({ x }) => scheduleOnRN(setDragged, Math.max(0, Math.min(1, x / width))),
        onUpdate: ({ x }) => scheduleOnRN(setDragged, Math.max(0, Math.min(1, x / width))),
        onFinalize: ({ x }) => scheduleOnRN(finish, Math.max(0, Math.min(1, x / width))),
    })

    return (
        <GestureDetector gesture={drag}>
            <View onLayout={onLayout} className="h-10 flex-1 justify-center">
                <View className="h-1 overflow-hidden rounded-full bg-list-glyph">
                    <Animated.View
                        className="h-full bg-foreground"
                        style={{ width: `${Math.min(1, shown) * 100}%` }}
                    />
                </View>
            </View>
        </GestureDetector>
    )
}

export default SeekBar
