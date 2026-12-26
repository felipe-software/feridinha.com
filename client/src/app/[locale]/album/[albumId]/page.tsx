import { getInitialAlbum } from "@/services/api/server"
import AlbumPageClient from "./_page-client"

type AlbumPageProps = {
    params: Promise<{ albumId: string }>
}

export default async function AlbumPage({ params }: AlbumPageProps) {
    const { albumId } = await params
    const initialAlbum = await getInitialAlbum(albumId)

    return <AlbumPageClient initialAlbum={initialAlbum} />
}
