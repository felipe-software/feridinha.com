import { View } from "nitro-ui-renderer"
import { useEffect } from "react"
import GalleryHome from "@/components/gallery/GalleryHome"
import LoggedOutHome from "@/components/gallery/LoggedOutHome"
import PhotoScreen from "@/components/photo/PhotoScreen"
import { refreshHistory, useIsLoggedIn } from "@/history/store"
import { useResume } from "@/launch/useResume"
import { forgetPhoto, useOpenPhoto } from "@/photo/openPhoto"
import { dropAllSendings } from "@/sending/queue"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"

const HomeScreen = () => {
    const isLoggedIn = useIsLoggedIn()
    const photo = useOpenPhoto()

    useEffect(() => {
        if (isLoggedIn) refreshHistory()
        else dropAllSendings()
        return forgetPhoto
    }, [isLoggedIn])

    useResume(refreshHistory)

    return (
        <View layout={FILL} style={{ background: colors.baseDark }}>
            {isLoggedIn ? <GalleryHome /> : <LoggedOutHome />}
            {photo && <PhotoScreen key={photo.name} photo={photo} />}
        </View>
    )
}

export default HomeScreen
