import { createIcon, type IconState } from "extension/icon"
import { TWITTER } from "extension/platforms"
import { useEffect, useRef } from "react"

const ImportIcon = ({ state = "idle" }: { state?: IconState }) => {
    const svgRef = useRef<SVGSVGElement>(null)
    const animateToRef = useRef<(state: IconState) => void>(null)

    useEffect(() => {
        animateToRef.current = createIcon(svgRef.current!, TWITTER)
    }, [])

    useEffect(() => animateToRef.current?.(state), [state])

    return <svg ref={svgRef} viewBox="0 0 24 24" aria-hidden="true" />
}

export default ImportIcon
