import { LOGO, LOGO_CENTER, LOGO_LAYERS } from "@extension/logo"
import { LOGO_SCALE } from "@extension/logoShapes"
import { G, Path } from "react-native-svg"
import LogoGradients, { getFill } from "@/components/LogoGradients"
import type { LoaderColors } from "@/components/statusShapes"

const PIECES = ["bar", "stem", "hook"] as const

const LogoPaths = ({ pieceColors }: { pieceColors?: LoaderColors }) => (
    <G transform={`scale(${LOGO_SCALE}) translate(${-LOGO_CENTER[0]} ${-LOGO_CENTER[1]})`}>
        {pieceColors ? (
            PIECES.map((name) => <Path key={name} d={LOGO[name].shape.d} fill={pieceColors[name]} />)
        ) : (
            <>
                <LogoGradients />
                {LOGO_LAYERS.map((layer, i) => (
                    <Path key={layer.d} d={layer.d} fill={getFill(layer, i)} opacity={layer.opacity} />
                ))}
            </>
        )}
    </G>
)

export default LogoPaths
