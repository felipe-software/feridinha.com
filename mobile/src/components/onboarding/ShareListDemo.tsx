import { useWindowDimensions, View } from "react-native"
import DemoAppGrid, { getFeridinhaPosition } from "@/components/onboarding/DemoAppGrid"
import DemoSheet from "@/components/onboarding/DemoSheet"
import DemoShareList, { APP_ROW_CENTER, MORE_BUTTON_INSET } from "@/components/onboarding/DemoShareList"
import TapHand from "@/components/onboarding/TapHand"
import { hasMoreButton, type HandSpot, type ListFrame } from "@/onboarding/listLesson"

const EDGE = 60
const HANDLE_REACH = 40
const LOW_LIST_OFFSET = 130
const TAP_OFFSET = { x: 10, y: 8 }

const ShareListDemo = ({ frame, top }: { frame: ListFrame; top: number }) => {
    const { width } = useWindowDimensions()
    const feridinha = getFeridinhaPosition(width)
    const spots: Record<HandSpot, { x: number; y: number }> = {
        rowEnd: { x: width - EDGE, y: APP_ROW_CENTER },
        rowStart: { x: EDGE, y: APP_ROW_CENTER },
        moreButton: { x: width - MORE_BUTTON_INSET + TAP_OFFSET.x, y: APP_ROW_CENTER + TAP_OFFSET.y },
        lowHandle: { x: width / 2, y: LOW_LIST_OFFSET + HANDLE_REACH },
        highHandle: { x: width / 2, y: HANDLE_REACH },
        feridinha: { x: feridinha.x + TAP_OFFSET.x, y: feridinha.y + TAP_OFFSET.y },
    }

    return (
        <View
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            className="absolute inset-x-0 bottom-0"
            style={{ top }}
        >
            <DemoSheet isOpen={frame.sheet === "list"} offset={hasMoreButton ? 0 : LOW_LIST_OFFSET}>
                <DemoShareList width={width} hasMoreButton={hasMoreButton} isAtEnd={!!frame.isRowAtEnd} />
            </DemoSheet>
            <DemoSheet isOpen={frame.sheet === "grid"}>
                <DemoAppGrid width={width} isPicked={frame.hand === "feridinha" && !!frame.isPressed} />
            </DemoSheet>
            <TapHand {...spots[frame.hand]} isShown={!frame.isHandHidden} isPressed={!!frame.isPressed} />
        </View>
    )
}

export default ShareListDemo
