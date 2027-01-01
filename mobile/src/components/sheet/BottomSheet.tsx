import { Motion, SheetKeyboard, Touchable, type TouchableView } from "app-controls"
import { View, type ViewRef } from "nitro-ui-renderer"
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react"
import { useSheetDrag } from "@/components/sheet/useSheetDrag"
import { messages } from "@/i18n"
import { useBack } from "@/launch/useBack"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"
import { SPRING } from "@/theme/motion"

const OVERSHOOT_SPACE = 64
const RESIZE_DELAY = 110
const OPENING = { duration: 250 }
const CLOSING = { duration: 220 }

export const SHEET_MAX_WIDTH = 480

type Props = {
    isOpen: boolean
    height: number
    maxHeight: number
    footer?: ReactNode
    children: ReactNode
    onCloseRequest: () => void
    onClosed: () => void
}

const BottomSheet = ({ isOpen, height, maxHeight, footer, children, onCloseRequest, onClosed }: Props) => {
    const scrim = useRef<TouchableView>(null)
    const column = useRef<ViewRef>(null)
    const mover = useRef<ViewRef>(null)
    const surface = useRef<TouchableView>(null)
    const shownHeight = useRef(0)
    const latest = useRef({ isOpen, onCloseRequest, onClosed })

    useLayoutEffect(() => {
        latest.current = { isOpen, onCloseRequest, onClosed }
    })

    useLayoutEffect(() => {
        if (!height || !surface.current || !mover.current || !column.current || !scrim.current) return
        const y = maxHeight - height
        if (shownHeight.current) Motion.spring(surface.current, { y }, { ...SPRING, delay: RESIZE_DELAY })
        else {
            Motion.set(surface.current, { y })
            Motion.set(mover.current, { y: height })
            Motion.animate(scrim.current, { opacity: 1 }, OPENING)
            SheetKeyboard.open(column.current, () => {
                if (latest.current.isOpen && mover.current) Motion.spring(mover.current, { y: 0 }, SPRING)
            })
        }
        shownHeight.current = height
    }, [height, maxHeight])

    useLayoutEffect(() => {
        const view = column.current
        return () => {
            if (view) SheetKeyboard.close(view)
        }
    }, [])

    useEffect(() => {
        if (isOpen || !mover.current || !column.current || !scrim.current) return
        const y = shownHeight.current + OVERSHOOT_SPACE
        SheetKeyboard.close(column.current)
        Motion.animate(scrim.current, { opacity: 0 }, CLOSING)
        Motion.animate(mover.current, { y }, CLOSING, () => latest.current.onClosed())
    }, [isOpen])

    useBack(isOpen ? onCloseRequest : undefined)

    const drag = useSheetDrag({ mover, shownHeight, onClose: () => latest.current.onCloseRequest() })

    return (
        <View layout={FILL}>
            <Touchable
                ref={scrim}
                blocksTouches
                label={messages.close}
                onPress={onCloseRequest}
                layout={FILL}
                style={{ background: colors.scrim, opacity: 0 }}
            />
            <View ref={column} layout={{ flex: 1, width: "100%", maxWidth: SHEET_MAX_WIDTH, alignSelf: "center" }}>
                <View ref={mover} layout={FILL}>
                    <Touchable
                        ref={surface}
                        blocksTouches
                        gestureRecognizers={[drag]}
                        layout={{
                            position: "absolute",
                            right: 0,
                            bottom: -OVERSHOOT_SPACE,
                            left: 0,
                            height: maxHeight + OVERSHOOT_SPACE,
                            overflow: "hidden",
                        }}
                        style={{
                            background: colors.base,
                            cornerRadius: 34,
                            maskedCorners: ["topLeft", "topRight"],
                            translateY: maxHeight + OVERSHOOT_SPACE,
                        }}
                    >
                        {children}
                        <View
                            isUserInteractionEnabled={false}
                            layout={{ position: "absolute", top: 10, alignSelf: "center", width: 32, height: 4 }}
                            style={{ background: colors.foreground, cornerRadius: 2, opacity: 0.55 }}
                        />
                    </Touchable>
                    <View layout={{ position: "absolute", right: 0, bottom: 0, left: 0 }}>{footer}</View>
                </View>
            </View>
        </View>
    )
}

export default BottomSheet
