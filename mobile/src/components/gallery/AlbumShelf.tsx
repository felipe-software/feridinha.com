import { List, ListDataSource, type ListItem } from "nitro-ui-renderer"
import { useLayoutEffect, useMemo, useState } from "react"
import AlbumFolder, { FOLDER_HEIGHT, FOLDER_WIDTH } from "@/components/gallery/AlbumFolder"
import type { Album } from "@/history/types"

const GAP = 10
export const SHELF_SIDE = 16
export const SHELF_TOP = 24
export const SHELF_BOTTOM = 10

export const SHELF_HEIGHT = SHELF_TOP + FOLDER_HEIGHT + SHELF_BOTTOM

type Rows = { album: Album }

const toItem = (album: Album): ListItem<Rows> => ({
    type: "album",
    key: album.id,
    width: FOLDER_WIDTH + GAP,
    data: album,
})

const createSource = (albums: Album[]) => {
    const source = new ListDataSource<Rows>()
    source.replaceData(albums.map(toItem))
    return source
}

type Props = { albums: Album[]; onOpen: (id: string) => void }

const AlbumShelf = ({ albums, onOpen }: Props) => {
    const [source] = useState(() => createSource(albums))
    const renderers = useMemo(
        () => ({
            album: ({ item }: { item: ListItem<Rows> }) => (
                <AlbumFolder album={item.data} onPress={() => onOpen(item.data.id)} />
            ),
        }),
        [onOpen],
    )

    useLayoutEffect(() => source.replaceData(albums.map(toItem)), [albums, source])

    return (
        <List
            horizontal
            dataSource={source}
            renderers={renderers}
            showsHorizontalScrollIndicator={false}
            contentPadding={{ top: SHELF_TOP, right: SHELF_SIDE - GAP, bottom: SHELF_BOTTOM, left: SHELF_SIDE }}
            layout={{ flex: 0, height: SHELF_HEIGHT }}
        />
    )
}

export default AlbumShelf
