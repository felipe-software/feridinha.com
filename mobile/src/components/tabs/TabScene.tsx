import { Touchable } from "app-controls"
import type { ReactNode } from "react"
import { FILL } from "@/theme/layout"

type Props = { isFocused: boolean; children: ReactNode }

const TabScene = ({ isFocused, children }: Props) => (
    <Touchable
        blocksTouches={isFocused}
        role={isFocused ? undefined : "hidden"}
        layout={FILL}
        style={{ opacity: isFocused ? 1 : 0 }}
    >
        {children}
    </Touchable>
)

export default TabScene
