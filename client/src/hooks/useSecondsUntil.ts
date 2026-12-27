import { useEffect, useState } from "react"

export const useSecondsUntil = (timestamp: number) => {
    const [now, setNow] = useState(() => Date.now())

    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(interval)
    }, [])

    return Math.max(0, Math.ceil((timestamp - now) / 1000))
}
