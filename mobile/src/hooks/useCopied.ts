import { Device } from "app-device"
import { useEffect, useState } from "react"

const COPIED_DURATION = 1500

export const useCopied = () => {
    const [isCopied, setIsCopied] = useState(false)

    useEffect(() => {
        if (!isCopied) return
        const timeout = setTimeout(() => setIsCopied(false), COPIED_DURATION)
        return () => clearTimeout(timeout)
    }, [isCopied])

    const copy = (text: string) => {
        Device.copySecret(text)
        setIsCopied(true)
    }

    return { isCopied, copy }
}
