import { useEffect, useRef, useState } from "react"

const LETTER_MIDDLE = 0.49

const useLetterPosition = () => {
    const textRef = useRef<HTMLHeadingElement>(null)
    const letterRef = useRef<HTMLSpanElement>(null)
    const [position, setPosition] = useState({ x: 0, y: 0 })

    useEffect(() => {
        const measure = () => {
            const text = textRef.current
            const letter = letterRef.current
            if (!text || !letter) return
            setPosition({
                x: letter.offsetLeft + letter.offsetWidth / 2 - text.offsetWidth / 2,
                y: letter.offsetTop + letter.offsetHeight * LETTER_MIDDLE - text.offsetHeight / 2,
            })
        }
        const observer = new ResizeObserver(measure)
        observer.observe(textRef.current!)
        void document.fonts.ready.then(measure)
        return () => observer.disconnect()
    }, [])

    return { textRef, letterRef, position }
}

export default useLetterPosition
