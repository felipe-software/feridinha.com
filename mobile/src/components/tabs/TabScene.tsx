import { Touchable } from "app-controls"
import type { ReactNode } from "react"
import { FILL } from "@/theme/layout"

type Props = { isFocused: boolean; children: ReactNode }

const TabScene = ({ isFocused, children }: Props) => (
    <Touchable blocksTouches isInvisible={!isFocused} layout={FILL}>
        {children}
    </Touchable>
)

export default TabScene
