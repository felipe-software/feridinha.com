import { ScrollView } from "react-native"
import AlbumFolder from "@/components/gallery/AlbumFolder"
import type { Album } from "@/history/types"

type Props = { albums: Album[]; onOpen: (id: string) => void }

const AlbumShelf = ({ albums, onOpen }: Props) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2.5 px-4 pt-1">
        {albums.map((album) => (
            <AlbumFolder key={album.id} album={album} onPress={() => onOpen(album.id)} />
        ))}
    </ScrollView>
)

export default AlbumShelf
