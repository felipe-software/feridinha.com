import { G, Path } from "react-native-svg"
import type { LoaderColors } from "@/components/statusShapes"
import { colors } from "@/theme"

const PIECES = [
    { d: "M70 59H1057A62 62 0 0 1 1119 121V340H351A281 281 0 0 1 70 59Z", name: "bar" },
    { d: "M385 850H245V319A281 281 0 0 0 351 340H526V850Z", name: "stem" },
    {
        d: "M987 824H582A56 56 0 0 0 526 880V1290A281 281 0 0 1 245 1009V824A281 281 0 0 1 526 543H706A281 281 0 0 1 987 824Z",
        name: "hook",
    },
] as const

const LOGO_COLORS: LoaderColors = { bar: colors.purple, stem: colors.purpleLight, hook: colors.purpleDark }

const LogoPaths = ({ pieceColors = LOGO_COLORS }: { pieceColors?: LoaderColors }) => (
    <G transform="scale(0.018) translate(-594.5 -674.5)">
        {PIECES.map(({ d, name }) => (
            <Path key={name} d={d} fill={pieceColors[name]} />
        ))}
    </G>
)

export default LogoPaths
