import { View } from "nitro-ui-renderer"
import type { ReactNode } from "react"
import { useMotion } from "@/hooks/useMotion"
import { useWindowSize } from "@/hooks/useWindowSize"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"
import { EASE } from "@/theme/motion"

const OPENING = { duration: 500, curve: EASE.spring }
const CLOSING = { duration: 250, curve: EASE.in }

type Props = { isOpen: boolean; offset?: number; children: ReactNode }

const DemoSheet = ({ isOpen, offset = 0, children }: Props) => {
    const { height } = useWindowSize()
    const view = useMotion({ y: isOpen ? offset : height }, isOpen ? OPENING : CLOSING, { start: { y: height } })
    return (
        <View
            ref={view}
            layout={{ ...FILL, overflow: "hidden" }}
            style={{ background: colors.list, cornerRadius: 28, maskedCorners: ["topLeft", "topRight"] }}
        >
            <View
                layout={{ position: "absolute", top: 10, alignSelf: "center", width: 36, height: 4 }}
                style={{ background: colors.listMuted, cornerRadius: 2 }}
            />
            {children}
        </View>
    )
}

export default DemoSheet
