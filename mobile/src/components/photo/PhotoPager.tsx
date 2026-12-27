import type { VideoPlayer } from "expo-video"
import type { Ref } from "react"
import { FlatList, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native"
import PhotoPage from "@/components/photo/PhotoPage"
import type { Upload } from "@/history/types"
import type { Screen } from "@/photo/photoFrame"

const getKey = ({ name }: Upload) => name

type Props = {
    ref: Ref<FlatList<Upload>>
    uploads: Upload[]
    index: number
    firstIndex: number
    screen: Screen
    player?: VideoPlayer
    isFramed: boolean
    isAnimated: boolean
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
    onDragStart: () => void
    onTurn: (name: string, quarters: number) => void
    onZoomedChange: (name: string, isZoomed: boolean) => void
    onTap: () => void
}

const PhotoPager = ({
    ref,
    uploads,
    index: current,
    firstIndex,
    screen,
    player,
    isFramed,
    isAnimated,
    onScroll,
    onDragStart,
    onTurn,
    onZoomedChange,
    onTap,
}: Props) => (
    <FlatList
        ref={ref}
        horizontal
        pagingEnabled
        data={uploads}
        extraData={[current, player, isFramed]}
        keyExtractor={getKey}
        getItemLayout={(_, index) => ({ index, length: screen.width, offset: screen.width * index })}
        initialScrollIndex={firstIndex}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        windowSize={3}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onScrollBeginDrag={onDragStart}
        renderItem={({ item, index }) => (
            <PhotoPage
                upload={item}
                screen={screen}
                player={index === current ? player : undefined}
                isCurrent={index === current}
                isFramed={isFramed}
                isAnimated={isAnimated}
                onTurn={onTurn}
                onZoomedChange={onZoomedChange}
                onTap={onTap}
            />
        )}
    />
)

export default PhotoPager
