import { Back } from "@/components/landing/UploadBox/LargeLimitModal/AccessBadge/styles"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"
import { useEffect } from "react"

const FILE_SIZE_GB = 5
const FILES = Array.from({ length: 10 }, (_, index) => index)
const FILL_DELAY = 0.42
const FILL_STAGGER = 0.095

export default function StorageSide({ isShown }: { isShown: boolean }) {
    const shouldReduceMotion = useReducedMotion()
    const fileCount = useMotionValue(0)
    const total = useTransform(fileCount, (count) => `${Math.round(count) * FILE_SIZE_GB}GB`)

    useEffect(() => {
        if (!isShown) return
        if (shouldReduceMotion) {
            fileCount.jump(FILES.length)
            return
        }
        fileCount.jump(0)
        const controls = animate(fileCount, FILES.length, {
            delay: FILL_DELAY,
            duration: FILES.length * FILL_STAGGER,
            ease: "linear",
        })
        return () => controls.stop()
    }, [fileCount, isShown, shouldReduceMotion])

    return (
        <Back>
            <motion.strong>{total}</motion.strong>
            <span className="files">
                {FILES.map((index) => (
                    <span key={index}>
                        <motion.b
                            initial={{ scale: 0 }}
                            animate={{ scale: isShown ? 1 : 0 }}
                            transition={
                                isShown && !shouldReduceMotion
                                    ? {
                                          type: "spring",
                                          stiffness: 420,
                                          damping: 17,
                                          delay: FILL_DELAY + index * FILL_STAGGER,
                                      }
                                    : { duration: 0, delay: isShown ? 0 : FILL_DELAY }
                            }
                        >
                            {FILE_SIZE_GB}GB
                        </motion.b>
                    </span>
                ))}
            </span>
        </Back>
    )
}
