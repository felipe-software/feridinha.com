import { Shapes, type ShapesView } from "app-controls"
import { useLayoutEffect, useRef, useState } from "react"
import { drawStatus, pickLoaderPoses, RESULT_DURATION, type Status } from "@/components/file/statusShapes"

const VIEW_SIZE = 24
const OVERFLOW = 2
const UNITS_WIDE = VIEW_SIZE + OVERFLOW * 2

const getSeconds = () => performance.now() / 1000

type Props = { status: Status; size: number }

const StatusIcon = ({ status, size }: Props) => {
    const view = useRef<ShapesView>(null)
    const [poses] = useState(pickLoaderPoses)
    const [startedAt] = useState(getSeconds)
    const previousStatus = useRef(status)

    useLayoutEffect(() => {
        const isMorphing = previousStatus.current === "loading" || status === "loading"
        const since = isMorphing ? getSeconds() : getSeconds() - RESULT_DURATION
        previousStatus.current = status

        const draw = () => {
            const now = getSeconds()
            if (view.current) view.current.fills = drawStatus(poses, status, now - startedAt, now - since)
            const isResting = status !== "loading" && now - since > RESULT_DURATION
            if (!isResting) frame = requestAnimationFrame(draw)
        }
        let frame = 0
        draw()
        return () => cancelAnimationFrame(frame)
    }, [poses, startedAt, status])

    const overflow = (size / VIEW_SIZE) * OVERFLOW
    const viewSize = size + overflow * 2
    return (
        <Shapes ref={view} unitsWide={UNITS_WIDE} layout={{ width: viewSize, height: viewSize, margin: -overflow }} />
    )
}

export default StatusIcon
