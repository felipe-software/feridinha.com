import { requireNativeView } from "expo"
import type { ViewProps } from "react-native"
import { withUniwind } from "uniwind"

type Props = ViewProps & { isRevealed: boolean; originX: number; originY: number }

export default withUniwind(requireNativeView<Props>("ShareSheet"))
