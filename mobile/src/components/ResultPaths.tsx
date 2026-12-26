import { check, dot, line, toPath } from "@extension/shapes"
import { Circle, Path } from "react-native-svg"
import { colors } from "@/theme"

const CHECK = toPath(check())
const EXCLAMATION = toPath(line(Math.PI / 2, 5, 0, -2.2, 2.9)) + toPath(dot(0, 4.7, 3.1))

const ResultPaths = ({ isError }: { isError: boolean }) => (
    <>
        <Circle r={10.6} fill={isError ? colors.error : colors.purple} />
        <Path d={isError ? EXCLAMATION : CHECK} fill={colors.foreground} />
    </>
)

export default ResultPaths
