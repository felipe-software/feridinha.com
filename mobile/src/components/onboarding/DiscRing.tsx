import { Motion } from "app-controls"
import { View, type ViewRef } from "nitro-ui-renderer"
import { useLayoutEffect, useRef } from "react"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"
import { EASE } from "@/theme/motion"

type Props = { size: number; scale: number; duration: number; delay?: number; isLooping?: boolean }

const DiscRing = ({ size, scale, duration, delay = 0, isLooping }: Props) => {
    const view = useRef<ViewRef>(null)

    useLayoutEffect(() => {
        const play = () => {
            if (!view.current) return
            Motion.set(view.current, { opacity: 0.9, scale: 1 })
            Motion.animate(view.current, { opacity: 0, scale }, { duration, delay, curve: EASE.out })
        }
        play()
        if (!isLooping) return
        const interval = setInterval(play, duration + delay)
        return () => clearInterval(interval)
    }, [delay, duration, isLooping, scale])

    return (
        <View
            ref={view}
            isUserInteractionEnabled={false}
            layout={{ ...FILL, borderWidth: 5 }}
            style={{ borderColor: colors.white, cornerRadius: size / 2 }}
        />
    )
}

export default DiscRing
