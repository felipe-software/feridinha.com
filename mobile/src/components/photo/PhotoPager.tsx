import type { VideoPlayer } from "expo-video"
import type { FlatList } from "react-native"
import Animated, { type AnimatedRef } from "react-native-reanimated"
import PhotoPage from "@/components/photo/PhotoPage"
import type { Upload } from "@/history/types"
import type { Screen, Turned } from "@/photo/photoFrame"
import type { ScrollHandler } from "@/photo/scrollHandler"

const getKey = ({ name }: Upload) => name

type Props = {
    ref: AnimatedRef<FlatList<Upload>>
    uploads: Upload[]
    index: number
    firstIndex: number
    screen: Screen
    player?: VideoPlayer
    playingName?: string
    turned?: Turned
    isFramed: boolean
    isAnimated: boolean
    onScroll: ScrollHandler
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
    playingName,
    turned,
    isFramed,
    isAnimated,
    onScroll,
    onTurn,
    onZoomedChange,
    onTap,
}: Props) => (
    <Animated.FlatList
        ref={ref}
        horizontal
        pagingEnabled
        data={uploads}
        extraData={[current, player, playingName, turned, isFramed]}
        keyExtractor={getKey}
        getItemLayout={(_, index) => ({ index, length: screen.width, offset: screen.width * index })}
        initialScrollIndex={firstIndex}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        windowSize={3}
        removeClippedSubviews={false}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={1}
        onScroll={onScroll}
        renderItem={({ item, index }) => (
            <PhotoPage
                upload={item}
                screen={screen}
                player={item.name === playingName ? player : undefined}
                quarters={item.name === turned?.name ? turned.quarters : 0}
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
