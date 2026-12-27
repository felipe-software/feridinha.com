import { Shapes } from "app-controls"
import { useState } from "react"
import { createWaveEdge, EDGE, WAVE } from "@/onboarding/introWave"

const WaveEdge = ({ top, unit }: { top: number; unit: number }) => {
    const [fills] = useState(createWaveEdge)
    return (
        <Shapes
            unitsWide={WAVE.width}
            fills={fills}
            layout={{ position: "absolute", top, right: 0, left: 0, height: EDGE.height * unit }}
        />
    )
}

export default WaveEdge
