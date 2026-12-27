import { LOGO_LAYERS, type Layer } from "@extension/logo"
import { Defs, LinearGradient, Stop } from "react-native-svg"

export const getFill = ({ fill }: Layer, index: number) => (typeof fill === "string" ? fill : `url(#logo${index})`)

const LogoGradients = () => (
    <Defs>
        {LOGO_LAYERS.map(({ fill }, i) => {
            if (typeof fill === "string") return null
            const [x1, y1] = fill.from
            const [x2, y2] = fill.to
            return (
                <LinearGradient key={i} id={`logo${i}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
                    {fill.stops.map(([offset, color, opacity]) => (
                        <Stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
                    ))}
                </LinearGradient>
            )
        })}
    </Defs>
)

export default LogoGradients
