import { Device } from "app-device"
import { useEffect, useRef } from "react"

type Handler = () => void

const handlers: Handler[] = []

const showTopHandler = () => Device.setOnBack(handlers.at(-1))

const addHandler = (handler: Handler) => {
    handlers.push(handler)
    showTopHandler()
    return () => {
        handlers.splice(handlers.indexOf(handler), 1)
        showTopHandler()
    }
}

export const useBack = (onBack?: Handler) => {
    const latest = useRef(onBack)
    const isActive = !!onBack

    useEffect(() => {
        latest.current = onBack
    })

    useEffect(() => (isActive ? addHandler(() => latest.current?.()) : undefined), [isActive])
}
