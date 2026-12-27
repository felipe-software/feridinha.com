import { View } from "nitro-ui-renderer"
import DemoAppGrid, { getFeridinhaPosition } from "@/components/onboarding/DemoAppGrid"
import DemoShareList, { APP_ROW_CENTER, MORE_BUTTON_INSET } from "@/components/onboarding/DemoShareList"
import DemoSheet from "@/components/onboarding/DemoSheet"
import TapHand from "@/components/onboarding/TapHand"
import { useWindowSize } from "@/hooks/useWindowSize"
import type { HandSpot, ListFrame } from "@/onboarding/listLesson"

const EDGE = 60
const TAP_OFFSET = { x: 10, y: 8 }

const ShareListDemo = ({ frame, top }: { frame: ListFrame; top: number }) => {
    const { width } = useWindowSize()
    const feridinha = getFeridinhaPosition(width)
    const spots: Record<HandSpot, { x: number; y: number }> = {
        rowEnd: { x: width - EDGE, y: APP_ROW_CENTER },
        rowStart: { x: EDGE, y: APP_ROW_CENTER },
        moreButton: { x: width - MORE_BUTTON_INSET + TAP_OFFSET.x, y: APP_ROW_CENTER + TAP_OFFSET.y },
        feridinha: { x: feridinha.x + TAP_OFFSET.x, y: feridinha.y + TAP_OFFSET.y },
    }

    return (
        <View isUserInteractionEnabled={false} layout={{ position: "absolute", top, right: 0, bottom: 0, left: 0 }}>
            <DemoSheet isOpen={frame.sheet === "list"}>
                <DemoShareList width={width} isAtEnd={!!frame.isRowAtEnd} />
            </DemoSheet>
            <DemoSheet isOpen={frame.sheet === "grid"}>
                <DemoAppGrid width={width} isPicked={frame.hand === "feridinha" && !!frame.isPressed} />
            </DemoSheet>
            <TapHand {...spots[frame.hand]} isShown={!frame.isHandHidden} isPressed={!!frame.isPressed} />
        </View>
    )
}

export default ShareListDemo
