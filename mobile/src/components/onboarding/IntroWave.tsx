import { Shapes, type ShapesView } from "app-controls"
import { Device } from "app-device"
import { useLayoutEffect, useRef, useState } from "react"
import { createIntroWave, LIFT, WAVE, WAVE_DURATION } from "@/onboarding/introWave"

const IntroWave = ({ unit }: { unit: number }) => {
    const view = useRef<ShapesView>(null)
    const [drawWave] = useState(createIntroWave)
    const [firstFrame] = useState(() => drawWave(Device.isMotionReduced ? WAVE_DURATION : 0))

    useLayoutEffect(() => {
        if (Device.isMotionReduced) return
        const startedAt = performance.now() + LIFT.delay
        const draw = () => {
            const time = performance.now() - startedAt
            if (time >= 0 && view.current) view.current.fills = drawWave(time)
            if (time < WAVE_DURATION) frame = requestAnimationFrame(draw)
        }
        let frame = requestAnimationFrame(draw)
        return () => cancelAnimationFrame(frame)
    }, [drawWave])

    return (
        <Shapes
            ref={view}
            unitsWide={WAVE.width}
            fills={firstFrame}
            layout={{
                position: "absolute",
                top: 0,
                right: 0,
                left: 0,
                height: (WAVE.above + WAVE.below) * unit,
            }}
        />
    )
}

export default IntroWave
