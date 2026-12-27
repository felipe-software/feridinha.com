import type { Size } from "nitro-ui-renderer"
import { createContext, useContext } from "react"

export const WindowSizeContext = createContext<Size>({ width: 0, height: 0 })

export const useWindowSize = () => useContext(WindowSizeContext)
