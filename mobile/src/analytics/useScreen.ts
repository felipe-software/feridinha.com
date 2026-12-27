import { Analytics } from "app-analytics"
import { useEffect } from "react"

const openScreens: { name: string }[] = []

export const useScreen = (name: string) => {
    useEffect(() => {
        const screen = { name }
        openScreens.push(screen)
        Analytics.showScreen(name)
        return () => {
            const wasOnTop = openScreens.at(-1) === screen
            openScreens.splice(openScreens.indexOf(screen), 1)
            const previous = openScreens.at(-1)
            if (wasOnTop && previous) Analytics.showScreen(previous.name)
        }
    }, [name])
}
