import type { Ref } from "react"
import { FlatList, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native"
import PhotoStripItem, { STRIP_ITEM_GAP, STRIP_ITEM_WIDTH } from "@/components/photo/PhotoStripItem"
import type { Upload } from "@/history/types"
import { STRIP_HEIGHT } from "@/photo/photoFrame"

export const STRIP_STEP = STRIP_ITEM_WIDTH + STRIP_ITEM_GAP

const getKey = ({ name }: Upload) => name
const getLayout = (_: unknown, index: number) => ({ index, length: STRIP_STEP, offset: STRIP_STEP * index })

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>

type Props = {
    ref: Ref<FlatList<Upload>>
    uploads: Upload[]
    index: number
    firstIndex: number
    screenWidth: number
    onSelect: (index: number) => void
    onScroll: (event: ScrollEvent) => void
    onDragStart: () => void
    onDragEnd: () => void
    onSettle: () => void
}

const PhotoStrip = ({
    ref,
    uploads,
    index: current,
    firstIndex,
    screenWidth,
    onSelect,
    onScroll,
    onDragStart,
    onDragEnd,
    onSettle,
}: Props) => (
    <FlatList
        ref={ref}
        horizontal
        data={uploads}
        extraData={current}
        keyExtractor={getKey}
        getItemLayout={getLayout}
        initialScrollIndex={firstIndex}
        initialNumToRender={12}
        windowSize={5}
        snapToInterval={STRIP_STEP}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onScrollBeginDrag={onDragStart}
        onScrollEndDrag={onDragEnd}
        onMomentumScrollEnd={onSettle}
        contentContainerClassName="items-center"
        contentContainerStyle={{ paddingHorizontal: (screenWidth - STRIP_ITEM_WIDTH) / 2 }}
        style={{ height: STRIP_HEIGHT, flexGrow: 0 }}
        renderItem={({ item, index }) => (
            <PhotoStripItem upload={item} index={index} side={Math.sign(index - current)} onPress={onSelect} />
        )}
    />
)

export default PhotoStrip
