import { useRecyclingState } from "@shopify/flash-list"
import FileThumb from "@/components/gallery/FileThumb"
import ThumbImage from "@/components/gallery/ThumbImage"
import { getLocalFile, getUploadSource } from "@/history/localFiles"
import { useHistory } from "@/history/store"
import { getImageThumb } from "@/history/thumbSource"

type Props = { name: string }

const ImageThumb = ({ name }: Props) => {
    const { history } = useHistory()
    const [hasThumbError, setHasThumbError] = useRecyclingState(false, [name, history])
    const [hasError, setHasError] = useRecyclingState(false, [name, history])
    if (hasError) return <FileThumb name={name} />
    if (getLocalFile(name) || hasThumbError) {
        return (
            <ThumbImage
                name={name}
                source={{ uri: getUploadSource(name) }}
                onError={() => setHasError(true)}
            />
        )
    }
    return (
        <ThumbImage
            name={name}
            source={getImageThumb(name)}
            onError={() => setHasThumbError(true)}
        />
    )
}

export default ImageThumb
