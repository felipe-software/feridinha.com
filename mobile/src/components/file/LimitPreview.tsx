import { Shapes, StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import { useEffect, useMemo, useState } from "react"
import { drawWave, WAVE_HEIGHT } from "@/components/file/drawWave"
import { LIMIT_MB } from "@/config"
import { useMotion } from "@/hooks/useMotion"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"
import { EASE } from "@/theme/motion"

const NUMBER_FADE = { duration: 250, delay: 350, curve: EASE.inOut }
const RISE = { duration: 1300, delay: 900, curve: EASE.rise }
const DRIFT = { duration: RISE.delay + RISE.duration }
const HIDDEN_DEPTH = 200
const START_LEVEL = LIMIT_MB.anonymous / LIMIT_MB.account

export const LIMIT_NUMBER_HEIGHT = 124

type Props = { width: number; height: number; footerHeight: number; isShown: boolean }

const easeInOut = (time: number) => (time < 0.5 ? 4 * time ** 3 : 1 - (2 - 2 * time) ** 3 / 2)

const getLimit = (elapsed: number) => {
    const progress = Math.min(1, Math.max(0, (elapsed - RISE.delay) / RISE.duration))
    return Math.round(LIMIT_MB.anonymous + (LIMIT_MB.account - LIMIT_MB.anonymous) * easeInOut(progress))
}

const LimitPreview = ({ width, height, footerHeight, isShown }: Props) => {
    const [limit, setLimit] = useState(LIMIT_MB.anonymous)
    const wave = useMemo(() => drawWave(width), [width])
    const liquid = useMotion({ y: isShown ? -WAVE_HEIGHT : height * (1 - START_LEVEL) }, RISE)
    const drift = useMotion({ x: isShown ? -width : 0 }, DRIFT)
    const number = useMotion({ opacity: isShown ? 1 : 0 }, NUMBER_FADE)

    useEffect(() => {
        if (!isShown) return
        const startedAt = performance.now()
        const count = () => {
            const current = getLimit(performance.now() - startedAt)
            setLimit(current)
            if (current < LIMIT_MB.account) frame = requestAnimationFrame(count)
        }
        let frame = requestAnimationFrame(count)
        return () => cancelAnimationFrame(frame)
    }, [isShown])

    return (
        <View layout={FILL} style={{ background: colors.baseDark }}>
            <View ref={liquid}>
                <View ref={drift} layout={{ width: width * 2 }}>
                    <Shapes unitsWide={width * 2} fills={wave} layout={{ width: width * 2, height: WAVE_HEIGHT }} />
                </View>
                <View layout={{ height: height + HIDDEN_DEPTH, marginTop: -1 }} style={{ background: colors.purple }} />
            </View>
            <View
                ref={number}
                layout={{ position: "absolute", left: 16, top: height - footerHeight - LIMIT_NUMBER_HEIGHT }}
            >
                <StyledText
                    role="hidden"
                    text={`${limit}MB`}
                    family="system"
                    weight={900}
                    fontSize={width * 0.26}
                    lineHeight={LIMIT_NUMBER_HEIGHT}
                    tracking={-4}
                    maxScale={1}
                    lines={1}
                    ellipsis="none"
                />
            </View>
        </View>
    )
}

export default LimitPreview
