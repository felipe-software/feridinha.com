import Svg from "react-native-svg"
import LoaderPaths from "@/components/LoaderPaths"
import LogoPaths from "@/components/LogoPaths"
import ResultPaths from "@/components/ResultPaths"

type Props = { status: "idle" | "loading" | "done" | "error"; size: number }

const FeridinhaIcon = ({ status, size }: Props) => (
    <Svg width={size} height={size} viewBox="-12 -12 24 24">
        {status === "idle" && <LogoPaths />}
        {status === "loading" && <LoaderPaths />}
        {(status === "done" || status === "error") && <ResultPaths isError={status === "error"} />}
    </Svg>
)

export default FeridinhaIcon
