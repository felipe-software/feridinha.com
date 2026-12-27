import { GestureRecognizerState, LongPressGestureRecognizer, View } from "nitro-ui-renderer"
import { useEffect, useRef, useState } from "react"
import Logo from "@/components/ui/Logo"
import { useMotion } from "@/hooks/useMotion"
import { EASE } from "@/theme/motion"

const ENTRANCE = { duration: 600, delay: 450, curve: EASE.spring }
const START = { opacity: 0, scale: 0.6 }

type Props = { size: number; onLongPress: () => void }

const LoginLogo = ({ size, onLongPress }: Props) => {
    const view = useMotion({ opacity: 1, scale: 1 }, ENTRANCE, { start: START })
    const latest = useRef(onLongPress)

    useEffect(() => {
        latest.current = onLongPress
    })

    const [longPress] = useState(() => {
        const recognizer = new LongPressGestureRecognizer()
        recognizer.onLongPress = () => {
            if (recognizer.state === GestureRecognizerState.Began) latest.current()
        }
        return recognizer
    })

    return (
        <View ref={view} gestureRecognizers={[longPress]}>
            <Logo size={size} />
        </View>
    )
}

export default LoginLogo
