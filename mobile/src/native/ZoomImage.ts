import { requireNativeView } from "expo"
import type { NativeSyntheticEvent, ViewProps } from "react-native"
import { withUniwind } from "uniwind"

type Props = ViewProps & {
    uri: string
    isCurrent: boolean
    onDisplay: (event: NativeSyntheticEvent<{ width: number; height: number }>) => void
    onFail: () => void
    onTap: () => void
    onTurn: (event: NativeSyntheticEvent<{ quarters: number }>) => void
    onZoomedChange: (event: NativeSyntheticEvent<{ isZoomed: boolean }>) => void
}

export default withUniwind(requireNativeView<Props>("ZoomImage"))
