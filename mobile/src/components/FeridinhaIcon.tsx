import Svg from "react-native-svg"
import LogoPaths from "@/components/LogoPaths"
import type { LoaderColors } from "@/components/statusShapes"

type Props = { size: number; pieceColors?: LoaderColors }

const FeridinhaIcon = ({ size, pieceColors }: Props) => (
    <Svg width={size} height={size} viewBox="-12 -12 24 24">
        <LogoPaths pieceColors={pieceColors} />
    </Svg>
)

export default FeridinhaIcon
