import { Burst } from "@/components/DailyHighlight/LikeButton/styles"
import { type CSSProperties, useState } from "react"
import { LuHeart } from "react-icons/lu"

const HEART_COLORS = ["--dracula-red", "--dracula-pink"]
const COLORS = [...HEART_COLORS, "--dracula-yellow", "--purple-gradient", "--foreground"]

const random = (min: number, max: number) => min + Math.random() * (max - min)
const pickColor = (colors: string[]) => `var(${colors[Math.floor(Math.random() * colors.length)]})`

const createConfetti = () => ({
    "--color": pickColor(COLORS),
    "--size": `${random(0.3, 0.6)}rem`,
    "--x": `${random(-3, 11)}rem`,
    "--peak": `${random(-10, -2.5)}rem`,
    "--spin": `${random(-540, 540)}deg`,
    "--duration": `${random(0.8, 1.3)}s`,
    "--delay": "0.1s",
})

const createHeart = (_: unknown, index: number) => ({
    "--color": pickColor(HEART_COLORS),
    "--size": `${random(1, 2.5)}rem`,
    "--x": `${random(-1, 9)}rem`,
    "--peak": `${random(-19, -9)}rem`,
    "--duration": `${random(1.3, 2)}s`,
    "--delay": `${0.1 + index * 0.05}s`,
})

const LikeBurst = () => {
    const [confetti] = useState(() => Array.from({ length: 28 }, createConfetti))
    const [hearts] = useState(() => Array.from({ length: 9 }, createHeart))

    return (
        <Burst aria-hidden="true">
            {confetti.map((style, index) => (
                <i style={style as CSSProperties} key={index} />
            ))}
            {hearts.map((style, index) => (
                <LuHeart style={style as CSSProperties} key={index} />
            ))}
        </Burst>
    )
}

export default LikeBurst
