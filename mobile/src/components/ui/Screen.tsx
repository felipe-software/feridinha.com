import { useViewSize, View } from "nitro-ui-renderer"
import type { ReactNode } from "react"
import { WindowSizeContext } from "@/hooks/useWindowSize"
import { FILL } from "@/theme/layout"

const Screen = ({ children }: { children: ReactNode }) => {
    const { ref, size } = useViewSize()
    return (
        <View ref={ref} layout={FILL}>
            {!!size?.width && <WindowSizeContext value={size}>{children}</WindowSizeContext>}
        </View>
    )
}

export default Screen
