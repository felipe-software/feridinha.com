import { G, Path } from "react-native-svg"
import { colors } from "@/theme"

const PIECES = [
    { d: "M70 59H1057A62 62 0 0 1 1119 121V340H351A281 281 0 0 1 70 59Z", color: colors.purple },
    { d: "M385 850H245V319A281 281 0 0 0 351 340H526V850Z", color: colors.purpleLight },
    {
        d: "M987 824H582A56 56 0 0 0 526 880V1290A281 281 0 0 1 245 1009V824A281 281 0 0 1 526 543H706A281 281 0 0 1 987 824Z",
        color: colors.purpleDark,
    },
]

const LogoPaths = () => (
    <G transform="scale(0.018) translate(-594.5 -674.5)">
        {PIECES.map(({ d, color }) => (
            <Path key={color} d={d} fill={color} />
        ))}
    </G>
)

export default LogoPaths
