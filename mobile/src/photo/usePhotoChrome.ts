import { useCallback, useEffect, useState } from "react"

type Chrome = "shown" | "hidden"

export const usePhotoChrome = (currentName: string) => {
    const [chrome, setChrome] = useState<Chrome>()
    const [zoomedName, setZoomedName] = useState<string>()
    const isZoomed = zoomedName === currentName

    const toggle = useCallback(() => setChrome((current) => (current === "hidden" ? "shown" : "hidden")), [])

    const changeZoomed = useCallback((name: string, isNowZoomed: boolean) => {
        setZoomedName(isNowZoomed ? name : undefined)
        setChrome(isNowZoomed ? "hidden" : "shown")
    }, [])

    useEffect(() => {
        if (zoomedName && !isZoomed) changeZoomed(zoomedName, false)
    }, [changeZoomed, isZoomed, zoomedName])

    return { isHidden: chrome === "hidden", hasChanged: !!chrome, isZoomed, toggle, changeZoomed }
}
