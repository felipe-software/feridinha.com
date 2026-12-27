import { useModalStore } from "@/hooks/useModalStore"
import { useInView, useReducedMotion } from "motion/react"
import { useTranslations } from "next-intl"
import type { AnimationItem } from "lottie-web"
import { type Ref, useCallback, useEffect, useRef, useState } from "react"
import { LuCircleHelp } from "react-icons/lu"
import { toast } from "react-toastify"
import { Container, Stage } from "@/components/landing/UploadBox/LargeLimitNotice/styles"

export const LARGE_LIMIT_MB = 5 * 1024

const PREVIOUS_LIMIT = "100MB"
const PREVIOUS_LIMIT_HOLD_MS = 600
const INTRO_END_FRAME = 163
const LAST_FRAME = 367

interface LargeLimitNoticeProps {
    limit: string
    ref?: Ref<HTMLButtonElement>
}

export default function LargeLimitNotice({ limit, ref }: LargeLimitNoticeProps) {
    const t = useTranslations("UploadBox")
    const tLargeLimit = useTranslations("LargeLimit")
    const setPage = useModalStore((state) => state.setPage)
    const shouldReduceMotion = useReducedMotion()
    const stageRef = useRef<HTMLSpanElement>(null)
    const isInView = useInView(stageRef)
    const [animation, setAnimation] = useState<AnimationItem | null>(null)
    const [hasLoadFailed, setLoadFailed] = useState(false)
    const [isGolden, setGolden] = useState(false)

    useEffect(() => {
        let isCancelled = false
        let loaded: AnimationItem | null = null

        Promise.all([import("lottie-web/build/player/lottie_light"), import("./animation.json")])
            .then(([{ default: lottie }, { default: animationData }]) => {
                if (isCancelled || !stageRef.current) return
                loaded = lottie.loadAnimation({
                    container: stageRef.current,
                    renderer: "svg",
                    autoplay: false,
                    animationData: structuredClone(animationData),
                    rendererSettings: { preserveAspectRatio: "xMidYMax slice" },
                })
                setAnimation(loaded)
            })
            .catch(() => {
                if (!isCancelled) setLoadFailed(true)
            })

        return () => {
            isCancelled = true
            loaded?.destroy()
        }
    }, [])

    const play = useCallback(() => {
        if (!animation) return
        setGolden(true)
        if (shouldReduceMotion) {
            animation.goToAndStop(INTRO_END_FRAME, true)
            return
        }
        animation.playSegments(
            [
                [0, INTRO_END_FRAME],
                [INTRO_END_FRAME, LAST_FRAME],
            ],
            true,
        )
    }, [animation, shouldReduceMotion])

    useEffect(() => {
        if (!animation || !isInView) return
        if (!isGolden) {
            const timeout = setTimeout(play, shouldReduceMotion ? 0 : PREVIOUS_LIMIT_HOLD_MS)
            return () => clearTimeout(timeout)
        }
        if (!shouldReduceMotion) animation.play()
        return () => animation.pause()
    }, [animation, isGolden, isInView, play, shouldReduceMotion])

    const openDetails = () =>
        import("@/components/landing/UploadBox/LargeLimitModal")
            .then(({ default: LargeLimitModal }) => setPage({ jsx: <LargeLimitModal /> }))
            .catch(() => toast.error(tLargeLimit("openError")))

    return (
        <Container
            ref={ref}
            type="button"
            aria-label={t("limitOf", { limit })}
            aria-haspopup="dialog"
            data-golden={isGolden}
            onClick={openDetails}
        >
            <span className="limit-notice">
                {t("limitOf", { limit: hasLoadFailed ? limit : PREVIOUS_LIMIT })}
                <LuCircleHelp />
            </span>
            <Stage ref={stageRef} className="ph-no-capture" aria-hidden />
        </Container>
    )
}
