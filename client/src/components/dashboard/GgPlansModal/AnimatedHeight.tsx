import { HeightFrame } from "@/components/dashboard/GgPlansModal/styles"
import { useEffect, useRef, useState, type ReactNode } from "react"

interface AnimatedHeightProps {
    children: ReactNode
}

export default function AnimatedHeight({ children }: AnimatedHeightProps) {
    const contentRef = useRef<HTMLDivElement>(null)
    const [height, setHeight] = useState<number>()

    useEffect(() => {
        const content = contentRef.current
        if (!content) return
        const observer = new ResizeObserver(() => setHeight(content.offsetHeight))
        observer.observe(content)
        return () => observer.disconnect()
    }, [])

    return (
        <HeightFrame style={{ height }}>
            <div ref={contentRef}>{children}</div>
        </HeightFrame>
    )
}
