import BannerPattern from "@/components/landing/UploadBox/LargeLimitModal/AccessBadge/BannerPattern"
import StorageSide from "@/components/landing/UploadBox/LargeLimitModal/AccessBadge/StorageSide"
import {
    Badge,
    Banner,
    Clasp,
    Cord,
    Flipper,
    Front,
    LimitPill,
} from "@/components/landing/UploadBox/LargeLimitModal/AccessBadge/styles"
import useUserDataStore from "@/hooks/useUserDataStore"
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react"
import { useTranslations } from "next-intl"
import { type CSSProperties, useEffect, useRef, useState } from "react"

const AUTO_FLIP_MS = 4000
const UNITS_PER_REM = 16
const CORD_TOP = -40
const CORD_LEFT = 110
const CORD_RIGHT = 338
const CLASP = { x: 224, y: 48 }
const CORD_LENGTH = Math.hypot(CLASP.x - CORD_LEFT, CLASP.y - CORD_TOP)
const MAX_SLACK = 160
const HANG_SPRING = { stiffness: 105, damping: 7.5 }
const FIXED_POINT = { top: 0, right: 0, bottom: 0, left: 0 }

const getCordBend = (anchorX: number, x: number, y: number) => {
    const slack = Math.max(0, CORD_LENGTH - Math.hypot(x - anchorX, y - CORD_TOP))
    return `${(anchorX + x) / 2} ${(CORD_TOP + y) / 2 + Math.min(slack, MAX_SLACK)}`
}

const getCordPath = (x: number, y: number) =>
    `M${CORD_LEFT} ${CORD_TOP}Q${getCordBend(CORD_LEFT, x, y)} ${x} ${y}Q${getCordBend(CORD_RIGHT, x, y)} ${CORD_RIGHT} ${CORD_TOP}`

export default function AccessBadge() {
    const t = useTranslations("LargeLimit")
    const userData = useUserDataStore((state) => state.userData)
    const shouldReduceMotion = useReducedMotion()
    const [unitsPerPixel] = useState(
        () => UNITS_PER_REM / parseFloat(getComputedStyle(document.documentElement).fontSize),
    )
    const [turns, setTurns] = useState(0)
    const [isDragging, setDragging] = useState(false)
    const hasDragged = useRef(false)

    const x = useMotionValue(0)
    const y = useMotionValue(0)
    const swing = useTransform(useVelocity(x), [-2000, 2000], [-28, 28])
    const rotate = useSpring(swing, { stiffness: 90, damping: 7 })
    const cordPath = useTransform(() =>
        getCordPath(CLASP.x + x.get() * unitsPerPixel, CLASP.y + y.get() * unitsPerPixel),
    )
    const rotateY = useSpring(0, { stiffness: 42, damping: 8.5 })
    const shine = useTransform(rotateY, (degrees) => `${Math.sin((degrees * Math.PI) / 180) * 55 - 14}%`)

    useEffect(() => {
        const degrees = turns * 180
        if (shouldReduceMotion) {
            rotateY.jump(degrees)
            return
        }
        rotateY.set(degrees)
        if (isDragging) return
        const timeout = setTimeout(() => setTurns(turns + 1), AUTO_FLIP_MS)
        return () => clearTimeout(timeout)
    }, [isDragging, rotateY, shouldReduceMotion, turns])

    const handleClick = () => {
        if (!hasDragged.current) setTurns(turns + 1)
    }

    return (
        <Banner>
            <BannerPattern />
            <Cord viewBox="0 0 448 336" aria-hidden>
                <motion.path d={cordPath} />
            </Cord>
            <Badge
                type="button"
                aria-label={t("flipBadge")}
                drag={!shouldReduceMotion}
                dragConstraints={FIXED_POINT}
                dragElastic={0.45}
                dragTransition={{ bounceStiffness: HANG_SPRING.stiffness, bounceDamping: HANG_SPRING.damping }}
                initial={shouldReduceMotion ? false : { x: -40, y: -450 }}
                animate={{ x: 0, y: 0 }}
                transition={{ type: "spring", ...HANG_SPRING }}
                style={{ x, y, rotate }}
                onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId)
                    hasDragged.current = false
                }}
                onDragStart={() => {
                    hasDragged.current = true
                    setDragging(true)
                }}
                onDragEnd={() => setDragging(false)}
                onClick={handleClick}
            >
                <Flipper style={{ rotateY, "--shine": shine } as CSSProperties}>
                    <Front>
                        <span className="photo" style={{ backgroundImage: `url("${userData?.profileImage}")` }} />
                        <span className="identity">
                            <strong>{userData?.name}</strong>
                            <span>{t("badge")}</span>
                            <LimitPill>
                                <span>GG</span>5GB
                            </LimitPill>
                        </span>
                    </Front>
                    <StorageSide isShown={turns % 2 === 1} />
                </Flipper>
                <Clasp />
            </Badge>
        </Banner>
    )
}
