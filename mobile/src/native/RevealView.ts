import { requireNativeView } from "expo"
import type { ViewProps } from "react-native"

type Props = ViewProps & { isRevealed: boolean; originX: number; originY: number }

export default requireNativeView<Props>("ShareSheet")
