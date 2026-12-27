import { useEffect } from "react"
import { AppState, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import GalleryHome from "@/components/gallery/GalleryHome"
import LoggedOutHome from "@/components/gallery/LoggedOutHome"
import PhotoCell from "@/components/photo/PhotoCell"
import { refreshHistory, useHistory } from "@/history/store"
import { dropAllSendings } from "@/sending/queue"

const HomeScreen = () => {
    const { top } = useSafeAreaInsets()
    const { isLoggedIn, history, hasError } = useHistory()

    useEffect(() => {
        if (!isLoggedIn) return dropAllSendings()
        refreshHistory()
        const subscription = AppState.addEventListener("change", (status) => {
            if (status === "active") refreshHistory()
        })
        return () => subscription.remove()
    }, [isLoggedIn])

    return (
        <View className="flex-1 bg-base-dark" style={{ paddingTop: top }}>
            {isLoggedIn ? <GalleryHome history={history} hasError={hasError} /> : <LoggedOutHome />}
            <PhotoCell />
        </View>
    )
}

export default HomeScreen
