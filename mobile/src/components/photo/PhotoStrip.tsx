import type { FlatList } from "react-native"
import Animated, { type AnimatedRef, type SharedValue } from "react-native-reanimated"
import PhotoStripItem, { STRIP_ITEM_GAP, STRIP_ITEM_WIDTH } from "@/components/photo/PhotoStripItem"
import type { Upload } from "@/history/types"
import { STRIP_HEIGHT } from "@/photo/photoFrame"
import type { ScrollHandler } from "@/photo/scrollHandler"

export const STRIP_STEP = STRIP_ITEM_WIDTH + STRIP_ITEM_GAP

const getKey = ({ name }: Upload) => name
const getLayout = (_: unknown, index: number) => ({ index, length: STRIP_STEP, offset: STRIP_STEP * index })

type Props = {
    ref: AnimatedRef<FlatList<Upload>>
    uploads: Upload[]
    position: SharedValue<number>
    firstIndex: number
    screenWidth: number
    onSelect: (index: number) => void
    onScroll: ScrollHandler
}

const PhotoStrip = ({ ref, uploads, position, firstIndex, screenWidth, onSelect, onScroll }: Props) => (
    <Animated.FlatList
        ref={ref}
        horizontal
        data={uploads}
        keyExtractor={getKey}
        getItemLayout={getLayout}
        initialScrollIndex={firstIndex}
        initialNumToRender={12}
        windowSize={5}
        snapToInterval={STRIP_STEP}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={1}
        onScroll={onScroll}
        contentContainerStyle={{
            alignItems: "center",
            paddingHorizontal: (screenWidth - STRIP_ITEM_WIDTH) / 2,
        }}
        style={{ height: STRIP_HEIGHT, flexGrow: 0 }}
        renderItem={({ item, index }) => (
            <PhotoStripItem upload={item} index={index} position={position} onPress={onSelect} />
        )}
    />
)

export default PhotoStrip
