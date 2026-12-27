import { useRecyclingState } from "@shopify/flash-list"
import FileThumb from "@/components/gallery/FileThumb"
import ThumbImage from "@/components/gallery/ThumbImage"
import { getLocalFile, getUploadSource } from "@/history/localFiles"
import { useHistory } from "@/history/store"
import { getImageThumb } from "@/history/thumbSource"

type Step = "thumb" | "original" | "icon"
type Props = { name: string }

const ImageThumb = ({ name }: Props) => {
    const { history } = useHistory()
    const [step, setStep] = useRecyclingState<Step>("thumb", [name, history])
    if (step === "icon") return <FileThumb name={name} />

    const isOriginal = step === "original" || !!getLocalFile(name)
    const source = isOriginal ? { uri: getUploadSource(name) } : getImageThumb(name)
    return <ThumbImage name={name} source={source} onError={() => setStep(isOriginal ? "icon" : "original")} />
}

export default ImageThumb
