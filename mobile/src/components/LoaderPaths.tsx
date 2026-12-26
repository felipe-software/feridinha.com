import { LOADERS } from "@extension/loaders"
import { toPath } from "@extension/shapes"
import { useEffect, useState } from "react"
import { Path } from "react-native-svg"
import { colors } from "@/theme"

const PIECES = [
    { name: "bar", color: colors.purple },
    { name: "stem", color: colors.purpleLight },
    { name: "hook", color: colors.purpleDark },
] as const

const pickPoses = () => LOADERS[Math.floor(Math.random() * LOADERS.length)]!.poses(1)

const LoaderPaths = () => {
    const [poses] = useState(pickPoses)
    const [time, setTime] = useState(0)

    useEffect(() => {
        const startedAt = performance.now()
        const tick = () => {
            setTime((performance.now() - startedAt) / 1000)
            frame = requestAnimationFrame(tick)
        }
        let frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [])

    return PIECES.map(({ name, color }) => {
        const shape = poses[name](time)
        return <Path key={name} d={toPath(shape)} fill={color} opacity={shape.opacity} />
    })
}

export default LoaderPaths
