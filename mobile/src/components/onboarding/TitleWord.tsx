import { Motion } from "app-controls"
import { View, type ViewRef } from "nitro-ui-renderer"
import { useLayoutEffect, useRef } from "react"
import { GLYPH_ROOM } from "@/components/onboarding/Entrance"
import TitleLine from "@/components/onboarding/TitleLine"
import type { TitleLine as Line } from "@/onboarding/fitTitle"
import { EASE } from "@/theme/motion"

const BELOW = { opacity: 0, y: 22 }
const SHOWN = { opacity: 1, y: 0 }
const ABOVE = { opacity: 0, y: -14 }
const ENTER = { duration: 320, curve: EASE.out }
const LEAVE = { duration: 180, curve: EASE.inOut }

type Props = { line: Line; delay?: number; isFleeting?: boolean }

const TitleWord = ({ line, delay, isFleeting = false }: Props) => {
    const view = useRef<ViewRef>(null)

    useLayoutEffect(() => {
        const word = view.current
        if (!word) return
        const leave = () => Motion.animate(word, ABOVE, LEAVE)
        Motion.set(word, BELOW)
        Motion.animate(word, SHOWN, { ...ENTER, delay }, isFleeting ? leave : undefined)
    }, [delay, isFleeting])

    return (
        <View ref={view} layout={{ ...GLYPH_ROOM, position: isFleeting ? "absolute" : "relative" }}>
            <TitleLine {...line} isCentered />
        </View>
    )
}

export default TitleWord
