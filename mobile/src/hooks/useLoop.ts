import { useEffect, useRef } from "react"

export const useLoop = (duration: number, play: () => void) => {
    const latest = useRef(play)

    useEffect(() => {
        latest.current()
        const interval = setInterval(() => latest.current(), duration)
        return () => clearInterval(interval)
    }, [duration])
}
