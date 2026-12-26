import { useEffect, useState } from "react"
import Svg, { Path } from "react-native-svg"
import { drawStatus, pickLoaderPoses, RESULT_DURATION, type LoaderColors, type Status } from "@/components/statusShapes"

const VIEW_SIZE = 24
const OVERFLOW = 2

const getSeconds = () => performance.now() / 1000

type Props = { status: Status; size: number; loaderColors?: LoaderColors }

const StatusIcon = ({ status, size, loaderColors }: Props) => {
    const [poses] = useState(pickLoaderPoses)
    const [startedAt] = useState(getSeconds)
    const [now, setNow] = useState(startedAt)
    const [shown, setShown] = useState({ status, since: startedAt })

    useEffect(() => {
        const since = getSeconds()
        setNow(since)
        setShown((previous) => {
            const isMorphing = previous.status === "loading" || status === "loading"
            return { status, since: isMorphing ? since : since - RESULT_DURATION }
        })
        const tick = () => {
            const time = getSeconds()
            setNow(time)
            const isResting = status !== "loading" && time - since > RESULT_DURATION
            if (!isResting) frame = requestAnimationFrame(tick)
        }
        let frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [status])

    const overflow = (size / VIEW_SIZE) * OVERFLOW
    const viewStart = -VIEW_SIZE / 2 - OVERFLOW
    const viewSize = VIEW_SIZE + OVERFLOW * 2

    return (
        <Svg
            width={size + overflow * 2}
            height={size + overflow * 2}
            viewBox={`${viewStart} ${viewStart} ${viewSize} ${viewSize}`}
            style={{ margin: -overflow }}
        >
            {drawStatus(poses, shown.status, now - startedAt, now - shown.since, loaderColors).map(
                ({ name, ...path }) => (
                    <Path key={name} {...path} />
                ),
            )}
        </Svg>
    )
}

export default StatusIcon
