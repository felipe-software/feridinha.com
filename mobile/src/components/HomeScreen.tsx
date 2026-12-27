import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useEffect, useState } from "react"
import { useScreen } from "@/analytics/useScreen"
import GalleryHome from "@/components/gallery/GalleryHome"
import HomeHeader from "@/components/gallery/HomeHeader"
import HomeMenu from "@/components/gallery/HomeMenu"
import LoggedOutHome from "@/components/gallery/LoggedOutHome"
import PhotoScreen from "@/components/photo/PhotoScreen"
import { refreshHistory, useIsLoggedIn } from "@/history/store"
import { useResume } from "@/launch/useResume"
import { forgetPhoto, useOpenPhoto } from "@/photo/openPhoto"
import { dropAllSendings } from "@/sending/queue"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"

const HEADER_HEIGHT = 52

const HomeScreen = () => {
    const { top } = useSafeAreaInsets()
    const isLoggedIn = useIsLoggedIn()
    const photo = useOpenPhoto()
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const contentTop = top + HEADER_HEIGHT

    useEffect(() => {
        if (isLoggedIn) refreshHistory()
        else dropAllSendings()
        return forgetPhoto
    }, [isLoggedIn])

    useScreen(isLoggedIn ? "Home" : "Logged out home")
    useResume(refreshHistory)

    return (
        <View layout={FILL} style={{ background: colors.baseDark }}>
            <View layout={{ position: "absolute", top, right: 0, left: 0 }}>
                <HomeHeader onOpenMenu={() => setIsMenuOpen(true)} />
            </View>
            {isLoggedIn ? <GalleryHome top={contentTop} /> : <LoggedOutHome top={contentTop} />}
            {isMenuOpen && <HomeMenu onClosed={() => setIsMenuOpen(false)} />}
            {photo && <PhotoScreen key={photo.name} photo={photo} />}
        </View>
    )
}

export default HomeScreen
