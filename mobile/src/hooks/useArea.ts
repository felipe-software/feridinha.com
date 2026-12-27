import { useCallback, useState } from "react"
import type { LayoutChangeEvent, LayoutRectangle } from "react-native"

export const useArea = () => {
    const [area, setArea] = useState<LayoutRectangle>()
    const onLayout = useCallback(({ nativeEvent }: LayoutChangeEvent) => setArea(nativeEvent.layout), [])
    return [area, onLayout] as const
}
