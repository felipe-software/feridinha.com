import type { ScreenStyleInterpolator } from "react-native-screen-transitions"
import { colors } from "@/theme"

export const PHOTO_BOUNDARY = "photo"

const BACKDROP_COLOR = colors.baseDark

export type PhotoMeta = { hasCell: boolean; isLikeCell: boolean }

export const animatePhoto: ScreenStyleInterpolator = ({ active, bounds, focused, progress }) => {
    "worklet"
    const photo = bounds(PHOTO_BOUNDARY)
    const isFlying = active.meta?.hasCell !== false && !!photo.link()
    const isLikeCell = active.meta?.isLikeCell !== false
    const isStillCell = !focused && isLikeCell
    if (isFlying && !isStillCell) {
        return photo.navigation.zoom({
            target: "bound",
            keepFocusedVisible: isLikeCell,
            borderRadius: 0,
            backgroundScale: 1,
            backdropColor: BACKDROP_COLOR,
            backdropOpacity: 1,
            drag: { translation: { vertical: 0.56 } },
        })
    }
    if (!focused) return {}
    return {
        backdrop: { style: { backgroundColor: BACKDROP_COLOR, opacity: progress } },
        content: { style: { opacity: progress, transform: [{ translateY: active.gesture.y }] } },
    }
}
