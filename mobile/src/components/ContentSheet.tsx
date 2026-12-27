import { useState, type ReactNode } from "react"
import { useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import BottomSheet from "@/components/BottomSheet"
import { useArea } from "@/hooks/useArea"

const BOTTOM_SPACE = 24

type Props = { onClosed: () => void; children: (close: () => void) => ReactNode }

const ContentSheet = ({ onClosed, children }: Props) => {
    const { top, bottom } = useSafeAreaInsets()
    const { height } = useWindowDimensions()
    const [content, onContentLayout] = useArea()
    const [isOpen, setIsOpen] = useState(true)
    const close = () => setIsOpen(false)

    return (
        <BottomSheet
            isOpen={isOpen}
            height={content?.height ?? 0}
            maxHeight={height - top}
            onCloseRequest={close}
            onClosed={onClosed}
        >
            <View
                accessibilityViewIsModal
                onLayout={onContentLayout}
                className="gap-5.5 px-6 pt-11"
                style={{ paddingBottom: bottom + BOTTOM_SPACE }}
            >
                {children(close)}
            </View>
        </BottomSheet>
    )
}

export default ContentSheet
