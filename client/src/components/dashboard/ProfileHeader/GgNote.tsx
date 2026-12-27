import {
    createNoteTexture,
    drawNote,
    NOTE_HEIGHT,
    NOTE_WIDTH,
    type NoteMotion,
} from "@/components/dashboard/ProfileHeader/drawNote"
import { useEffect, useRef, type PointerEvent } from "react"

interface GgNoteProps {
    label: string
}

export default function GgNote({ label }: GgNoteProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const motionRef = useRef<NoteMotion>({ time: 0.6, gust: 0, push: 0, pointerX: 0.5 })
    const isPointerOver = useRef(false)

    useEffect(() => {
        const canvas = canvasRef.current
        const context = canvas?.getContext("2d")
        if (!canvas || !context) return

        const motion = motionRef.current
        let frame = 0
        let previous = 0
        let observer: IntersectionObserver | undefined
        let isUnmounted = false

        const start = async () => {
            const [mainFont] = getComputedStyle(canvas).fontFamily.split(",")
            const texture = await createNoteTexture(label, mainFont)
            if (isUnmounted) return
            drawNote(context, texture, motion)
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) return

            const animate = (now: number) => {
                const elapsed = Math.min(0.05, (now - previous) / 1000)
                const target = isPointerOver.current ? 1 : 0
                previous = now
                motion.time += elapsed * (0.8 + motion.gust * 1.4)
                motion.gust += (target * 0.45 - motion.gust) * elapsed * 2.7
                motion.push += (target - motion.push) * elapsed * 6
                drawNote(context, texture, motion)
                frame = requestAnimationFrame(animate)
            }
            observer = new IntersectionObserver(([entry]) => {
                cancelAnimationFrame(frame)
                previous = performance.now()
                if (entry.isIntersecting) frame = requestAnimationFrame(animate)
            })
            observer.observe(canvas)
        }

        start().catch(console.error)

        return () => {
            isUnmounted = true
            observer?.disconnect()
            cancelAnimationFrame(frame)
        }
    }, [label])

    const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        motionRef.current.pointerX = ((event.clientX - bounds.left) / bounds.width - 0.03) / 0.94
        isPointerOver.current = true
    }

    return (
        <canvas
            ref={canvasRef}
            width={NOTE_WIDTH}
            height={NOTE_HEIGHT}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => {
                isPointerOver.current = false
            }}
        />
    )
}
