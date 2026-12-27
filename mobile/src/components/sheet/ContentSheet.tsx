import { useKeyboardInset, useSafeAreaInsets, useViewSize, View } from "nitro-ui-renderer"
import { useState, type ReactNode } from "react"
import BottomSheet from "@/components/sheet/BottomSheet"
import { useWindowSize } from "@/hooks/useWindowSize"

const BOTTOM_SPACE = 24

type Props = { onClosed: () => void; children: (close: () => void) => ReactNode }

const ContentSheet = ({ onClosed, children }: Props) => {
    const { top, bottom } = useSafeAreaInsets()
    const { height } = useWindowSize()
    const keyboardInset = useKeyboardInset()
    const { ref, size } = useViewSize()
    const [isOpen, setIsOpen] = useState(true)
    const close = () => setIsOpen(false)

    return (
        <BottomSheet
            isOpen={isOpen}
            height={size?.height ?? 0}
            maxHeight={height - top}
            onCloseRequest={close}
            onClosed={onClosed}
        >
            <View
                ref={ref}
                layout={{
                    gap: 22,
                    paddingTop: 44,
                    paddingHorizontal: 24,
                    paddingBottom: bottom + keyboardInset + BOTTOM_SPACE,
                }}
            >
                {children(close)}
            </View>
        </BottomSheet>
    )
}

export default ContentSheet
