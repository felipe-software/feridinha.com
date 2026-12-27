import { View } from "react-native"
import Transition from "react-native-screen-transitions"
import UploadThumb from "@/components/gallery/UploadThumb"
import { PHOTO_BOUNDARY } from "@/photo/animatePhoto"
import { usePhotoCell } from "@/photo/openPhoto"

const PhotoCell = () => {
    const cell = usePhotoCell()
    if (!cell) return null

    const { upload, rect } = cell
    const { x, y, width, height } = rect
    return (
        <Transition.Boundary
            id={PHOTO_BOUNDARY}
            pointerEvents="none"
            importantForAccessibility="no-hide-descendants"
            style={{ position: "absolute", left: x, top: y, width, height }}
        >
            <View className="absolute inset-0 overflow-hidden">
                <UploadThumb upload={upload} />
            </View>
        </Transition.Boundary>
    )
}

export default PhotoCell
